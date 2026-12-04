import { settingsStore } from "#/lib/settings/preferences";
import type { OwnPresenceShow } from "#/types/xmpp";

const MAX_STATUS_LENGTH = 256;

export function setPresenceShow(show: OwnPresenceShow) {
	settingsStore.update((current) => ({
		...current,
		presence: { ...current.presence, show },
	}));
}

export function setPresenceStatus(status: string) {
	const trimmed = status.trim().slice(0, MAX_STATUS_LENGTH);
	settingsStore.update((current) => ({
		...current,
		presence: { ...current.presence, status: trimmed },
	}));
}
