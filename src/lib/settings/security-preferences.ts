import { settingsStore } from "#/lib/settings/preferences";

export function setDefaultEncryption(defaultEncryption: "none" | "omemo") {
	settingsStore.update((current) => ({
		...current,
		security: { ...current.security, defaultEncryption },
	}));
}

export function setRememberOmemoUnlock(rememberOmemoUnlock: boolean) {
	settingsStore.update((current) => ({
		...current,
		security: { ...current.security, rememberOmemoUnlock },
	}));
}

export function setBlindTrust(blindTrust: boolean) {
	settingsStore.update((current) => ({
		...current,
		security: { ...current.security, blindTrust },
	}));
}
