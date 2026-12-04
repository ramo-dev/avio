import type { OwnPresenceShow } from "#/types/xmpp";

export type ThemePreference = "system" | "light" | "dark";

export interface AppearanceSettings {
	theme: ThemePreference;
}

export interface SoundSettings {
	muted: boolean;
	volume: number;
}

export interface ChatSettings {
	enterToSend: boolean;
	typingIndicators: boolean;
	readReceipts: boolean;
	/** Close the open conversation with Escape when focus is not in an input. */
	closeWithEscape: boolean;
}

export interface NotificationSettings {
	enabled: boolean;
	previews: boolean;
	/** Keep showing system notifications while away, busy, or invisible. */
	whenAway: boolean;
}

export interface CallSettings {
	/** Show the call layout preview. Signaling is not implemented yet. */
	ui: boolean;
}

export interface PresenceSettings {
	show: OwnPresenceShow;
	status: string;
}

export type DefaultEncryption = "none" | "omemo";

export interface SecuritySettings {
	defaultEncryption: DefaultEncryption;
	rememberOmemoUnlock: boolean;
	/** Automatically trust new OMEMO devices until the user verifies them. */
	blindTrust: boolean;
}

export interface Settings {
	version: 1;
	appearance: AppearanceSettings;
	sounds: SoundSettings;
	chats: ChatSettings;
	notifications: NotificationSettings;
	calls: CallSettings;
	presence: PresenceSettings;
	security: SecuritySettings;
}
