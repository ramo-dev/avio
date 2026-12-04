import type { VCardTemp } from "stanza/protocol";
import type { Profile } from "#/types/profile";
import { EMPTY_PROFILE } from "#/types/profile";

const MAX_AVATAR_BASE64 = 512 * 1024;

interface RecordLike {
	type?: string;
	value?: string;
	data?: unknown;
	mediaType?: string;
}

function recordsOf(vcard: VCardTemp | undefined): RecordLike[] {
	return (vcard?.records ?? []) as unknown as RecordLike[];
}

function fieldValue(records: RecordLike[], type: string): string {
	const record = records.find((candidate) => candidate.type === type);
	return typeof record?.value === "string" ? record.value.trim() : "";
}

function avatarFromRecords(records: RecordLike[]): string | null {
	const photo = records.find((candidate) => candidate.type === "photo");
	if (!photo || typeof photo.data !== "string") return null;
	const data = photo.data.trim();
	if (!data || data.length > MAX_AVATAR_BASE64) return null;
	return `data:${photo.mediaType || "image/jpeg"};base64,${data}`;
}

export function profileFromVCard(vcard: VCardTemp | undefined): Profile {
	if (!vcard) return EMPTY_PROFILE;
	const records = recordsOf(vcard);
	return {
		fullName: vcard.fullName?.trim() ?? "",
		nickname: fieldValue(records, "nickname"),
		organization: fieldValue(records, "organization"),
		role: fieldValue(records, "role"),
		email: fieldValue(records, "email"),
		timezone: fieldValue(records, "timezone"),
		avatar: avatarFromRecords(records),
	};
}

function splitAvatar(
	avatar: string,
): { mediaType: string; data: string } | null {
	const match = /^data:([^;,]+);base64,(.+)$/s.exec(avatar);
	if (!match) return null;
	return { mediaType: match[1] ?? "image/jpeg", data: match[2] ?? "" };
}

export function vCardFromProfile(profile: Profile): VCardTemp {
	const records: unknown[] = [];
	function addField(type: string, value: string) {
		if (value.trim()) records.push({ type, value: value.trim() });
	}

	addField("nickname", profile.nickname);
	addField("organization", profile.organization);
	addField("role", profile.role);
	addField("email", profile.email);
	addField("timezone", profile.timezone);

	if (profile.avatar) {
		const photo = splitAvatar(profile.avatar);
		if (photo?.data) {
			records.push({
				type: "photo",
				mediaType: photo.mediaType,
				data: photo.data,
			});
		}
	}

	return {
		format: "vcard-temp",
		fullName: profile.fullName.trim() || undefined,
		records,
	} as VCardTemp;
}
