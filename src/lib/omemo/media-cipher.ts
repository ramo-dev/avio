import { webCryptoMediaCipher } from "#/lib/omemo/media";
import type { MediaCipher } from "#/types/attachment";

let activeCipher: MediaCipher = webCryptoMediaCipher;

/**
 * Platform seam for XEP-0454 media crypto.
 *
 * The web build starts with WebCrypto. The desktop bootstrap can install a
 * Rust-backed implementation once the native file pipeline exists, so callers
 * never need to know where key material is handled.
 */
export function getMediaCipher(): MediaCipher {
	return activeCipher;
}

export function setMediaCipher(cipher: MediaCipher): void {
	activeCipher = cipher;
}
