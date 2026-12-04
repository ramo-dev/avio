import { describe, expect, it } from "vitest";
import { fingerprintIdentityKey } from "#/lib/omemo/fingerprint";

describe("OMEMO fingerprints", () => {
	it("hashes the raw Curve25519 key, not the legacy 0x05 prefix", async () => {
		const raw = new Uint8Array(32).fill(7);
		const prefixed = new Uint8Array(33);
		prefixed[0] = 0x05;
		prefixed.set(raw, 1);

		const rawFingerprint = await fingerprintIdentityKey(raw.buffer);
		const prefixedFingerprint = await fingerprintIdentityKey(prefixed.buffer);

		expect(prefixedFingerprint).toBe(rawFingerprint);
		expect(rawFingerprint).toMatch(/^[a-f0-9]{8}( [a-f0-9]{8})+$/);
	});
});
