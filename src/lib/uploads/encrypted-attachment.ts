import { MAX_ENCRYPTED_MEDIA_BYTES } from "#/lib/omemo/media";
import { getMediaCipher } from "#/lib/omemo/media-cipher";
import {
	assertSafeRemoteUrl,
	readResponseWithLimit,
} from "#/lib/uploads/remote-url";
import type { MediaCipher, MessageAttachment } from "#/types/attachment";

/** Fetches and authenticates one XEP-0454 attachment. */
export async function loadEncryptedAttachment(
	attachment: MessageAttachment,
	cipher: MediaCipher = getMediaCipher(),
): Promise<Blob> {
	const encryption = attachment.encryption;
	if (!encryption) {
		throw new Error("The attachment is not encrypted.");
	}

	const target = assertSafeRemoteUrl(attachment.url);
	let response: Response;
	try {
		response = await fetch(target, { credentials: "omit" });
	} catch {
		throw new Error(
			"The encrypted file could not be downloaded. The file host may block browser downloads (CORS).",
		);
	}
	if (!response.ok) {
		throw new Error(`The encrypted file download failed (${response.status}).`);
	}
	// A redirect can leave HTTPS or point back at the local network.
	if (response.url) assertSafeRemoteUrl(response.url);

	const data = await readResponseWithLimit(
		response,
		MAX_ENCRYPTED_MEDIA_BYTES + 16,
	);

	const plaintext = await cipher.decrypt(data, encryption.key, encryption.iv);
	return new Blob([plaintext], {
		type: attachment.mimeType || "application/octet-stream",
	});
}

/**
 * In-webview save path for encrypted attachments.
 *
 * A native build should replace this with an OS save dialog so downloads never
 * round-trip through a blob URL in the webview.
 */
export async function saveEncryptedAttachment(
	attachment: MessageAttachment,
	cipher: MediaCipher = getMediaCipher(),
): Promise<void> {
	const blob = await loadEncryptedAttachment(attachment, cipher);
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = attachment.name;
	link.rel = "noreferrer";
	link.click();
	window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
