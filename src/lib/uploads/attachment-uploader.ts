import { getKind } from "#/lib/chat/attachments";
import { buildAesGcmUrl, MAX_ENCRYPTED_MEDIA_BYTES } from "#/lib/omemo/media";
import { getMediaCipher } from "#/lib/omemo/media-cipher";
import { isDesktopShell } from "#/lib/platform/desktop-shell";
import type {
	AttachmentPut,
	AttachmentUploader,
	EncryptedAttachmentUpload,
	MediaCipher,
	UploadSlot,
} from "#/types/attachment";
import type { XmppAdapter } from "#/types/store";

const NO_SERVICE_PATTERN = /no upload service discovered/i;

/** Turns discovery failures into a message that names the actual cause. */
export function uploadServiceErrorMessage(error: unknown): string {
	const detail = error instanceof Error ? error.message : "";
	if (NO_SERVICE_PATTERN.test(detail)) {
		return "This server does not advertise file uploads (XEP-0363). Enable the upload component under this account's domain.";
	}
	return detail || "The file upload service could not be discovered.";
}

/**
 * Upload and download URLs must use HTTPS: the app runs in a secure context,
 * so plain http:// URLs are blocked by mixed-content rules and the CSP.
 */
export function insecureServiceUrlMessage(
	uploadUrl: string,
	downloadUrl: string,
): string | null {
	const urls = [uploadUrl, downloadUrl];
	const unsupported = urls.some((value) => {
		try {
			const { protocol, username, password } = new URL(value);
			return (
				(protocol !== "https:" && protocol !== "http:") ||
				Boolean(username) ||
				Boolean(password)
			);
		} catch {
			return true;
		}
	});
	if (unsupported) {
		return "The upload service returned an unsupported URL. Upload and download URLs must use http(s) without credentials.";
	}
	const insecure = urls.find((url) => url.startsWith("http://"));
	if (!insecure) return null;
	if (typeof window === "undefined") return null;
	const secure = isDesktopShell() || window.location.protocol === "https:";
	if (!secure) return null;
	return "The upload service returned an insecure http:// URL, which this app blocks. Configure the server's public upload URL as https://.";
}

export function uploadFailureMessage(status: number): string {
	if (status === 404) {
		return "Upload failed with status 404: the upload endpoint is not reachable. Check that the reverse proxy routes the upload path to the server.";
	}
	if (status === 413) {
		return "Upload failed with status 413: the server rejected the file as too large.";
	}
	return `Upload failed with status ${status}.`;
}

export function createAttachmentUploader(
	adapter: XmppAdapter,
	cipher: MediaCipher = getMediaCipher(),
	put: AttachmentPut = putFile,
): AttachmentUploader {
	return {
		async upload(file, onProgress) {
			let service: Awaited<ReturnType<typeof adapter.getUploadService>>;
			try {
				service = await adapter.getUploadService();
			} catch (error) {
				throw new Error(uploadServiceErrorMessage(error));
			}

			if (service.maxSize && file.size > service.maxSize) {
				throw new Error(
					`${file.name} is larger than the server's ${formatSize(service.maxSize)} limit.`,
				);
			}

			const slot = await adapter.getUploadSlot(service.jid, {
				name: file.name,
				size: file.size,
				mediaType: file.type || undefined,
			});

			const blocked = insecureServiceUrlMessage(slot.upload.url, slot.download);
			if (blocked) throw new Error(blocked);

			await put(file, slot, onProgress);
			onProgress?.(100);

			return {
				id: crypto.randomUUID(),
				url: slot.download,
				name: file.name,
				kind: getKind(file),
				mimeType: file.type || undefined,
				size: file.size,
			};
		},

		async uploadEncrypted(
			file,
			onProgress,
		): Promise<EncryptedAttachmentUpload> {
			if (file.size > MAX_ENCRYPTED_MEDIA_BYTES) {
				throw new Error(
					`${file.name} is larger than the ${formatSize(MAX_ENCRYPTED_MEDIA_BYTES)} encrypted attachment limit.`,
				);
			}

			let service: Awaited<ReturnType<typeof adapter.getUploadService>>;
			try {
				service = await adapter.getUploadService();
			} catch (error) {
				throw new Error(uploadServiceErrorMessage(error));
			}

			if (service.maxSize && file.size + 16 > service.maxSize) {
				throw new Error(
					`${file.name} is larger than the server's ${formatSize(service.maxSize)} limit after encryption.`,
				);
			}
			const encrypted = await cipher.encrypt(await file.arrayBuffer());

			const slot = await adapter.getUploadSlot(service.jid, {
				name: file.name,
				size: encrypted.bytes.byteLength,
				mediaType: "application/octet-stream",
			});

			const blocked = insecureServiceUrlMessage(slot.upload.url, slot.download);
			if (blocked) throw new Error(blocked);

			const payload = new Blob([encrypted.bytes], {
				type: "application/octet-stream",
			});
			await put(payload, slot, onProgress);
			onProgress?.(100);

			const body = buildAesGcmUrl(
				slot.download,
				encrypted.keyHex,
				encrypted.ivHex,
			);
			if (!body) {
				throw new Error(
					"Encrypted attachments require an HTTPS upload service.",
				);
			}

			return {
				body,
				attachment: {
					id: crypto.randomUUID(),
					url: slot.download,
					name: file.name,
					kind: getKind(file),
					mimeType: file.type || undefined,
					size: file.size,
					encryption: {
						scheme: "aesgcm",
						iv: encrypted.ivHex,
						key: encrypted.keyHex,
						sourceUrl: body,
					},
				},
			};
		},
	};
}

function putFile(
	file: Blob,
	slot: UploadSlot,
	onProgress?: (percent: number) => void,
): Promise<void> {
	return new Promise((resolve, reject) => {
		const request = new XMLHttpRequest();
		request.open("PUT", slot.upload.url);
		for (const header of slot.upload.headers ?? []) {
			request.setRequestHeader(header.name, header.value);
		}

		request.upload.onprogress = (event) => {
			if (event.lengthComputable) {
				onProgress?.((event.loaded / event.total) * 100);
			}
		};

		request.onload = () => {
			if (request.status >= 200 && request.status < 300) {
				resolve();
			} else {
				reject(new Error(uploadFailureMessage(request.status)));
			}
		};
		request.onerror = () =>
			reject(
				new Error(
					`The upload connection to ${uploadHost(slot.upload.url)} failed. The server may advertise an unreachable upload URL.`,
				),
			);
		request.onabort = () => reject(new Error("The upload was cancelled."));
		request.send(file);
	});
}

function uploadHost(url: string): string {
	try {
		return new URL(url).host;
	} catch {
		return "the upload service";
	}
}

function formatSize(bytes: number): string {
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
