import { settingsStore } from "#/lib/settings/preferences";

export function setNotificationsEnabled(enabled: boolean) {
	settingsStore.update((current) => ({
		...current,
		notifications: { ...current.notifications, enabled },
	}));
}

export function setNotificationPreviews(previews: boolean) {
	settingsStore.update((current) => ({
		...current,
		notifications: { ...current.notifications, previews },
	}));
}

export function setNotificationsWhenAway(whenAway: boolean) {
	settingsStore.update((current) => ({
		...current,
		notifications: { ...current.notifications, whenAway },
	}));
}
