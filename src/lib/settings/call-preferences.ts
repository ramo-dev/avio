import { settingsStore } from "#/lib/settings/preferences";

export function setCallUi(ui: boolean) {
	settingsStore.update((current) => ({
		...current,
		calls: { ...current.calls, ui },
	}));
}
