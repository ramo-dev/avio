import { decodeBase64 } from "#/lib/omemo/base64";

const GROUP_SIZE = 8;
const CURVE25519_TYPE_BYTE = 0x05;

/**
 * Formats key bytes as grouped, lowercase hexadecimal.
 *
 * XEP-0384 asks clients to split the identity key hex into eight groups of
 * eight characters so fingerprints are easy to compare out of band. The value
 * is not hashed: hashing it would break comparison with every other client.
 */
export function formatFingerprint(bytes: Uint8Array): string {
	let hex = "";
	for (const byte of bytes) {
		hex += byte.toString(16).padStart(2, "0");
	}
	const groups: string[] = [];
	for (let index = 0; index < hex.length; index += GROUP_SIZE) {
		groups.push(hex.slice(index, index + GROUP_SIZE));
	}
	return groups.join(" ");
}

/**
 * XEP-0384 fingerprints are the IdentityKey's byte-encoded Curve25519 public
 * key. Legacy libsignal serialization prefixes that key with 0x05; the prefix
 * is not part of the fingerprint and must be stripped.
 */
function curve25519Bytes(identityKey: ArrayBuffer): Uint8Array<ArrayBuffer> {
	const bytes = new Uint8Array(identityKey);
	return bytes.length === 33 && bytes[0] === CURVE25519_TYPE_BYTE
		? bytes.subarray(1)
		: bytes;
}

/**
 * Renders an identity public key the way Gajim and Conversations do: the raw
 * Curve25519 key as grouped lowercase hex, never a digest of it.
 */
export async function fingerprintIdentityKey(
	identityKey: ArrayBuffer,
): Promise<string> {
	return formatFingerprint(curve25519Bytes(identityKey));
}

/**
 * Derives a fingerprint from a base64 identity key as published in a bundle.
 *
 * Returns `null` for malformed input so callers can skip a bad device without
 * exposing or decoding key bytes further.
 */
export async function fingerprintFromBase64(
	identityKey: string,
): Promise<string | null> {
	const bytes = decodeBase64(identityKey);
	if (!bytes || bytes.byteLength === 0) return null;
	return fingerprintIdentityKey(bytes.buffer);
}
