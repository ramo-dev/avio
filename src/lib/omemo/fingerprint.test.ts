import { describe, expect, it } from "vitest";
import { fingerprintIdentityKey } from "#/lib/omemo/fingerprint";

function sequence(length: number, start = 0): Uint8Array<ArrayBuffer> {
	const bytes = new Uint8Array(length);
	for (let index = 0; index < length; index += 1) bytes[index] = start + index;
	return bytes;
}

describe("OMEMO fingerprints", () => {
	it("uses the raw Curve25519 key hex, not a SHA-256 digest", async () => {
		const fingerprint = await fingerprintIdentityKey(sequence(32).buffer);

		expect(fingerprint).toBe(
			"00010203 04050607 08090a0b 0c0d0e0f 10111213 14151617 18191a1b 1c1d1e1f",
		);
	});

	it("strips the legacy 0x05 prefix", async () => {
		const raw = sequence(32, 7);
		const prefixed = new Uint8Array(33);
		prefixed[0] = 0x05;
		prefixed.set(raw, 1);

		const rawFingerprint = await fingerprintIdentityKey(raw.buffer);
		const prefixedFingerprint = await fingerprintIdentityKey(prefixed.buffer);

		expect(prefixedFingerprint).toBe(rawFingerprint);
		expect(rawFingerprint).toMatch(/^[a-f0-9]{8}( [a-f0-9]{8})+$/);
	});
});
