import {
	fileNameFromUrl,
	kindFromName,
	mimeTypeFromName,
} from "#/lib/chat/attachments";
import { stableHash } from "#/lib/xmpp/stable-hash";
import type {
	AttachmentEncryption,
	MediaCipher,
	MessageAttachment,
} from "#/types/attachment";

/** WebCrypto needs the whole file in memory, so this build has a hard cap. */
export const MAX_ENCRYPTED_MEDIA_BYTES = 50 * 1024 * 1024;

const KEY_BYTES = 32;
const IV_BYTES = 12;
const TAG_BITS = 128;
const AES_GCM_URL_FRAGMENT = /^[0-9a-f]{88}$/i;

function toHex(bytes: Uint8Array<ArrayBuffer>): string {
	let value = "";
	for (const byte of bytes) {
		value += byte.toString(16).padStart(2, "0");
	}
	return value;
}

function fromHex(value: string): Uint8Array<ArrayBuffer> | null {
	if (value.length % 2 !== 0 || !/^[0-9a-f]*$/i.test(value)) return null;
	const bytes = new Uint8Array(value.length / 2);
	for (let index = 0; index < bytes.length; index += 1) {
		bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16);
	}
	return bytes;
}

function requireSubtle(): SubtleCrypto {
	const subtle = globalThis.crypto?.subtle;
	if (!subtle) {
		throw new Error("Encrypted media requires Web Crypto in this environment.");
	}
	return subtle;
}

/**
 * XEP-0454 media cipher backed by Web Crypto.
 *
 * The browser implementation keeps plaintext in the webview. A native build can
 * implement `MediaCipher` over a Tauri command without touching callers.
 */
export const webCryptoMediaCipher: MediaCipher = {
	async encrypt(data) {
		const subtle = requireSubtle();
		const key = globalThis.crypto.getRandomValues(new Uint8Array(KEY_BYTES));
		const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
		const cryptoKey = await subtle.importKey(
			"raw",
			key,
			{ name: "AES-GCM" },
			false,
			["encrypt"],
		);
		const sealed = await subtle.encrypt(
			{ name: "AES-GCM", iv, tagLength: TAG_BITS },
			cryptoKey,
			data,
		);
		return {
			bytes: sealed,
			keyHex: toHex(key),
			ivHex: toHex(iv),
		};
	},

	async decrypt(data, keyHex, ivHex) {
		const key = fromHex(keyHex);
		const iv = fromHex(ivHex);
		if (key?.byteLength !== KEY_BYTES || iv?.byteLength !== IV_BYTES) {
			throw new Error("The encrypted file metadata is invalid.");
		}
		const subtle = requireSubtle();
		const cryptoKey = await subtle.importKey(
			"raw",
			key,
			{ name: "AES-GCM" },
			false,
			["decrypt"],
		);
		return subtle.decrypt(
			{ name: "AES-GCM", iv, tagLength: TAG_BITS },
			cryptoKey,
			data,
		);
	},
};

export interface ParsedAesGcmUrl {
	/** HTTPS URL of the encrypted object, with the key fragment removed. */
	url: string;
	encryption: AttachmentEncryption;
}

/**
 * Strict XEP-0454 URL parser.
 *
 * Only `aesgcm://host/path#<24 hex IV><64 hex key>` is accepted. The fragment
 * must be exactly 88 hex characters; anything else is treated as text, not as
 * an encrypted attachment.
 */
export function parseAesGcmUrl(value: string): ParsedAesGcmUrl | null {
	let parsed: URL;
	try {
		parsed = new URL(value.trim());
	} catch {
		return null;
	}
	if (
		parsed.protocol !== "aesgcm:" ||
		parsed.username.length > 0 ||
		parsed.password.length > 0 ||
		parsed.host.length === 0
	) {
		return null;
	}

	const fragment = parsed.hash.replace(/^#/, "");
	if (!AES_GCM_URL_FRAGMENT.test(fragment)) return null;

	const iv = fragment.slice(0, 24).toLowerCase();
	const key = fragment.slice(24).toLowerCase();
	if (!fromHex(iv) || !fromHex(key)) return null;

	const base = `${parsed.host}${parsed.pathname}${parsed.search}`;
	return {
		url: `https://${base}`,
		encryption: {
			scheme: "aesgcm",
			iv,
			key,
			sourceUrl: `aesgcm://${base}#${iv}${key}`,
		},
	};
}

/** Builds the XEP-0454 body from a completed XEP-0363 HTTPS download URL. */
export function buildAesGcmUrl(
	downloadUrl: string,
	keyHex: string,
	ivHex: string,
): string | null {
	if (
		!AES_GCM_URL_FRAGMENT.test(`${ivHex}${keyHex}`) ||
		!fromHex(ivHex) ||
		!fromHex(keyHex)
	) {
		return null;
	}
	let parsed: URL;
	try {
		parsed = new URL(downloadUrl);
	} catch {
		return null;
	}
	if (parsed.protocol !== "https:" || parsed.host.length === 0) return null;
	return `aesgcm://${parsed.host}${parsed.pathname}${parsed.search}#${ivHex}${keyHex}`;
}

/**
 * Recognizes a strictly formatted XEP-0454 message body.
 *
 * The optional second line is an embedded JPEG thumbnail per XEP-0454. It is
 * validated but not rendered in this build.
 */
export function parseEncryptedMediaMessage(body: string): {
	body: "";
	attachments: MessageAttachment[];
} | null {
	const lines = body.trim().split(/\r?\n/);
	const parsed = parseAesGcmUrl(lines[0] ?? "");
	if (!parsed) return null;

	const thumbnail = lines[1]?.trim();
	if (thumbnail && !thumbnail.startsWith("data:image/")) return null;
	if (lines.length > 2) return null;

	const name = fileNameFromUrl(parsed.url);
	return {
		body: "",
		attachments: [
			{
				id: `aesgcm-${stableHash(parsed.encryption.sourceUrl)}`,
				url: parsed.url,
				name,
				kind: kindFromName(name),
				mimeType: mimeTypeFromName(name),
				encryption: parsed.encryption,
			},
		],
	};
}

export { toHex as bytesToHex, fromHex as hexToBytes };
