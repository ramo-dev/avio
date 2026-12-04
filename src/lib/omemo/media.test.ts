// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
	buildAesGcmUrl,
	parseAesGcmUrl,
	parseEncryptedMediaMessage,
	webCryptoMediaCipher,
} from "#/lib/omemo/media";

const KEY = "68e9af38a97aaf82faa4063b4d0878a61261534410c8a84331eaac851759f587";
const IV = "8c3d050e9386ec173861778f";
const DOWNLOAD = "https://download.example.com/files/photo.png";

describe("XEP-0454 media encryption", () => {
	it("round-trips bytes through AES-256-GCM", async () => {
		const plaintext = new TextEncoder().encode("encrypted file body");
		const payload = await webCryptoMediaCipher.encrypt(
			plaintext.buffer as ArrayBuffer,
		);

		expect(payload.keyHex).toHaveLength(64);
		expect(payload.ivHex).toHaveLength(24);
		expect(payload.bytes.byteLength).toBe(plaintext.byteLength + 16);

		const decrypted = await webCryptoMediaCipher.decrypt(
			payload.bytes,
			payload.keyHex,
			payload.ivHex,
		);
		expect(new TextDecoder().decode(decrypted)).toBe("encrypted file body");
	});

	it("rejects tampered ciphertext", async () => {
		const payload = await webCryptoMediaCipher.encrypt(
			new Uint8Array([1, 2, 3, 4]).buffer,
		);
		const tampered = new Uint8Array(payload.bytes);
		tampered[0] = (tampered[0] ?? 0) ^ 0xff;

		await expect(
			webCryptoMediaCipher.decrypt(
				tampered.buffer,
				payload.keyHex,
				payload.ivHex,
			),
		).rejects.toThrow();
	});

	it("rejects invalid key and IV lengths", async () => {
		await expect(
			webCryptoMediaCipher.decrypt(new ArrayBuffer(16), "00", IV),
		).rejects.toThrow("invalid");
	});
});

describe("aesgcm URLs", () => {
	it("builds the IV+key fragment from HTTPS uploads", () => {
		expect(buildAesGcmUrl(DOWNLOAD, KEY, IV)).toBe(
			`aesgcm://download.example.com/files/photo.png#${IV}${KEY}`,
		);
	});

	it("refuses non-HTTPS upload URLs", () => {
		expect(buildAesGcmUrl("http://download.example.com/file", KEY, IV)).toBe(
			null,
		);
	});

	it("parses the URL back and strips the key from the HTTPS URL", () => {
		const parsed = parseAesGcmUrl(
			`aesgcm://download.example.com/files/photo.png#${IV}${KEY}`,
		);

		expect(parsed?.url).toBe(DOWNLOAD);
		expect(parsed?.encryption).toMatchObject({
			scheme: "aesgcm",
			iv: IV,
			key: KEY,
			sourceUrl: `aesgcm://download.example.com/files/photo.png#${IV}${KEY}`,
		});
	});

	it("accepts uppercase hex but normalizes it", () => {
		const parsed = parseAesGcmUrl(
			`aesgcm://download.example.com/file#${IV.toUpperCase()}${KEY.toUpperCase()}`,
		);
		expect(parsed?.encryption.iv).toBe(IV);
		expect(parsed?.encryption.key).toBe(KEY);
	});

	it("rejects malformed or unsafe URLs", () => {
		expect(parseAesGcmUrl("https://example.com/file")).toBeNull();
		expect(parseAesGcmUrl(`aesgcm://example.com/file#${IV}`)).toBeNull();
		expect(
			parseAesGcmUrl(`aesgcm://user:pass@example.com/file#${IV}${KEY}`),
		).toBeNull();
		expect(parseAesGcmUrl(`aesgcm:///file#${IV}${KEY}`)).toBeNull();
		expect(
			parseAesGcmUrl(`aesgcm://example.com/file#${"z".repeat(88)}`),
		).toBeNull();
	});
});

describe("encrypted media messages", () => {
	it("recognizes a strict XEP-0454 body", () => {
		const body = `aesgcm://download.example.com/files/photo.png#${IV}${KEY}`;
		const parsed = parseEncryptedMediaMessage(body);

		expect(parsed?.body).toBe("");
		expect(parsed?.attachments).toHaveLength(1);
		expect(parsed?.attachments[0]).toMatchObject({
			url: DOWNLOAD,
			name: "photo.png",
			kind: "image",
			encryption: { scheme: "aesgcm", iv: IV, key: KEY },
		});
	});

	it("accepts an optional embedded thumbnail", () => {
		const body = [
			`aesgcm://download.example.com/files/photo.png#${IV}${KEY}`,
			"data:image/jpeg;base64,/9j/4AAQ",
		].join("\n");

		expect(parseEncryptedMediaMessage(body)?.attachments).toHaveLength(1);
	});

	it("does not treat arbitrary text or extra lines as attachments", () => {
		expect(parseEncryptedMediaMessage("hello")).toBeNull();
		expect(
			parseEncryptedMediaMessage(
				[
					`aesgcm://download.example.com/file#${IV}${KEY}`,
					"data:image/jpeg;base64,/9j/4AAQ",
					"extra",
				].join("\n"),
			),
		).toBeNull();
		expect(
			parseEncryptedMediaMessage(
				[
					`aesgcm://download.example.com/file#${IV}${KEY}`,
					"not a thumbnail",
				].join("\n"),
			),
		).toBeNull();
	});
});
