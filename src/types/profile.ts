export interface Profile {
	fullName: string;
	nickname: string;
	organization: string;
	role: string;
	email: string;
	timezone: string;
	/** Data URL for the avatar, or null when none is set. */
	avatar: string | null;
}

export const EMPTY_PROFILE: Profile = {
	fullName: "",
	nickname: "",
	organization: "",
	role: "",
	email: "",
	timezone: "",
	avatar: null,
};
