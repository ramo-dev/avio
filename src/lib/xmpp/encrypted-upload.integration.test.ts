// @vitest-environment node

import { describe, expect, it } from "vitest";
import { webCryptoMediaCipher } from "#/lib/omemo/media";
import { createAttachmentUploader } from "#/lib/uploads/attachment-uploader";
import { createStanzaAdapter } from "#/lib/xmpp/client";
import type { UploadSlot } from "#/types/attachment";

const enabled = process.env.XMPP_INTEGRATION === "1";
const websocketUrl =
	process.env.XMPP_WEBSOCKET_URL ?? "ws://localhost:5280/xmpp-websocket";
const JID = process.env.XMPP_UPLOAD_JID ?? "ivan@localhost";
const PASSWORD = process.env.XMPP_UPLOAD_PASSWORD ?? "bob123";

function testFile(bytes: Uint8Array<ArrayBuffer>): File {
	return {
		name: "avio-encrypted-test.bin",
		size: bytes.byteLength,
		type: "application/octet-stream",
		arrayBuffer: async () => bytes.slice().buffer,
	} as File;
}

async function putWithFetch(
	file: Blob,
	slot: UploadSlot,
	onProgress?: (percent: number) => void,
): Promise<void> {
	const headers: Record<string, string> = {};
	for (const header of slot.upload.headers ?? []) {
		headers[header.name] = header.value;
	}
	const response = await fetch(slot.upload.url, {
		method: "PUT",
		headers,
		body: file,
	});
	if (!response.ok) {
		throw new Error(`Upload failed with status ${response.status}.`);
	}
	onProgress?.(100);
}

describe.skipIf(!enabled)("encrypted upload integration", () => {
	it("uploads ciphertext and decrypts it through the real upload service", async () => {
		const adapter = createStanzaAdapter();
		try {
			await adapter.connect({ jid: JID, password: PASSWORD, websocketUrl });

			const uploader = createAttachmentUploader(
				adapter,
				webCryptoMediaCipher,
				putWithFetch,
			);
			const plaintext = crypto.getRandomValues(new Uint8Array(4096));
			const upload = await uploader.uploadEncrypted(testFile(plaintext));
			const encryption = upload.attachment.encryption;
			if (!encryption) throw new Error("Expected encrypted metadata.");

			expect(upload.body.startsWith("aesgcm://")).toBe(true);
			expect(upload.attachment.url.startsWith("https://")).toBe(true);
			expect(upload.body).toContain(encryption.iv + encryption.key);

			const response = await fetch(upload.attachment.url);
			expect(response.ok).toBe(true);
			const sealed = await response.arrayBuffer();
			const decrypted = await webCryptoMediaCipher.decrypt(
				sealed,
				encryption.key,
				encryption.iv,
			);
			expect(new Uint8Array(decrypted)).toEqual(plaintext);
		} finally {
			await adapter.disconnect();
		}
	}, 60_000);
});
