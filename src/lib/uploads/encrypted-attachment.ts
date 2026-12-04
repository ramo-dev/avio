import { MAX_ENCRYPTED_MEDIA_BYTES } from "#/lib/omemo/media";
import { getMediaCipher } from "#/lib/omemo/media-cipher";
import { saveAttachmentBytes } from "#/lib/platform/files";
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
			"The encrypted file could not be downloaded. The file host may block cross-origin downloads (CORS).",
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
 * Decrypts an attachment and saves it: native dialog on desktop, download on
 * the web harness.
 */
export async function saveEncryptedAttachment(
	attachment: MessageAttachment,
	cipher: MediaCipher = getMediaCipher(),
): Promise<void> {
	const blob = await loadEncryptedAttachment(attachment, cipher);
	await saveAttachmentBytes(
		new Uint8Array(await blob.arrayBuffer()),
		attachment.name,
		blob.type,
	);
}
