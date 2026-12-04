import { describe, expect, it } from "vitest";
import { avatarInitials } from "#/lib/format/avatar";

describe("avatarInitials", () => {
	it("uses the first and last name parts", () => {
		expect(avatarInitials("Jane Doe", "jane@example.org")).toBe("JD");
		expect(avatarInitials("Aleksandra Wiśniewska-Kowalczyk", "a@b.c")).toBe(
			"AK",
		);
	});

	it("does not combine a leading emoji with a letter", () => {
		expect(avatarInitials("🙂 Aleksandra", "a@b.c")).toBe("AL");
		expect(avatarInitials("🙂", "a@b.c")).toBe("🙂");
	});

	it("falls back to the JID when there is no name", () => {
		expect(
			avatarInitials(undefined, "bartholomew.fitzgerald@example.org"),
		).toBe("BF");
	});

	it("keeps short single names readable", () => {
		expect(avatarInitials("Jo", "jo@example.org")).toBe("JO");
	});
});
