import type { VCardTemp } from "stanza/protocol";
import { describe, expect, it } from "vitest";
import { profileFromVCard, vCardFromProfile } from "#/lib/xmpp/profile";
import type { Profile } from "#/types/profile";

const profile: Profile = {
	fullName: "Romeo Montague",
	nickname: "Romeo",
	organization: "gajim.org",
	role: "Developer",
	email: "mail@example.org",
	timezone: "Europe/Berlin",
	avatar: "data:image/jpeg;base64,AAAA",
};

describe("vCard profile", () => {
	it("reads vCard-temp fields and the photo", () => {
		const parsed = profileFromVCard(vCardFromProfile(profile) as VCardTemp);
		expect(parsed).toEqual(profile);
	});

	it("falls back to an empty profile", () => {
		expect(profileFromVCard(undefined)).toEqual({
			fullName: "",
			nickname: "",
			organization: "",
			role: "",
			email: "",
			timezone: "",
			avatar: null,
		});
	});

	it("drops oversized avatars instead of blowing up memory", () => {
		const huge: VCardTemp = {
			fullName: "x",
			records: [
				{
					type: "photo",
					mediaType: "image/jpeg",
					data: "A".repeat(600 * 1024) as never,
				},
			],
		};
		expect(profileFromVCard(huge).avatar).toBeNull();
	});
});
