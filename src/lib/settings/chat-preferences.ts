import { settingsStore } from "#/lib/settings/preferences";

export function setEnterToSend(enterToSend: boolean) {
	settingsStore.update((current) => ({
		...current,
		chats: { ...current.chats, enterToSend },
	}));
}

export function setTypingIndicators(typingIndicators: boolean) {
	settingsStore.update((current) => ({
		...current,
		chats: { ...current.chats, typingIndicators },
	}));
}

export function setReadReceipts(readReceipts: boolean) {
	settingsStore.update((current) => ({
		...current,
		chats: { ...current.chats, readReceipts },
	}));
}

export function setCloseWithEscape(closeWithEscape: boolean) {
	settingsStore.update((current) => ({
		...current,
		chats: { ...current.chats, closeWithEscape },
	}));
}
