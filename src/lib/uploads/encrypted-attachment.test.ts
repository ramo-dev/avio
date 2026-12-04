// @vitest-environment node

import { afterEach, describe, expect, it, vi } from "vitest";
import { webCryptoMediaCipher } from "#/lib/omemo/media";
import { loadEncryptedAttachment } from "#/lib/uploads/encrypted-attachment";
import type { MessageAttachment } from "#/types/attachment";

function attachment(
	url = "https://cdn.example.com/photo.png",
): MessageAttachment {
	return {
		id: "enc-1",
		url,
		name: "photo.png",
		kind: "image",
		mimeType: "image/png",
		encryption: {
			scheme: "aesgcm",
			iv: "00".repeat(12),
			key: "00".repeat(32),
			sourceUrl: `aesgcm://cdn.example.com/photo.png#${"00".repeat(44)}`,
		},
	};
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("loadEncryptedAttachment", () => {
	it("fetches and decrypts with the URL-keyed metadata", async () => {
		const payload = await webCryptoMediaCipher.encrypt(
			new TextEncoder().encode("file bytes").buffer as ArrayBuffer,
		);
		const target = attachment();
		if (target.encryption) {
			target.encryption.iv = payload.ivHex;
			target.encryption.key = payload.keyHex;
		}
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => new Response(payload.bytes)),
		);

		const blob = await loadEncryptedAttachment(target);

		expect(blob.type).toBe("image/png");
		expect(await blob.text()).toBe("file bytes");
	});

	it("refuses non-HTTPS download URLs before fetching", async () => {
		const fetch = vi.fn();
		vi.stubGlobal("fetch", fetch);

		await expect(
			loadEncryptedAttachment(attachment("http://cdn.example.com/photo.png")),
		).rejects.toThrow("HTTPS");
		expect(fetch).not.toHaveBeenCalled();
	});

	it("refuses local network hosts before fetching", async () => {
		const fetch = vi.fn();
		vi.stubGlobal("fetch", fetch);

		await expect(
			loadEncryptedAttachment(attachment("https://127.0.0.1/photo.png")),
		).rejects.toThrow("local network");
		expect(fetch).not.toHaveBeenCalled();
	});

	it("rejects an oversize declared body before reading it", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(
				async () =>
					new Response("tiny", { headers: { "content-length": "999999999" } }),
			),
		);

		await expect(loadEncryptedAttachment(attachment())).rejects.toThrow(
			"larger than",
		);
	});

	it("explains a blocked cross-origin download", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => {
				throw new TypeError("Failed to fetch");
			}),
		);

		await expect(loadEncryptedAttachment(attachment())).rejects.toThrow("CORS");
	});
});
