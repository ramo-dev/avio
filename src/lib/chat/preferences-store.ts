import {
	DEFAULT_CHAT_PREFERENCE,
	loadChatPreferences,
	saveChatPreferences,
} from "#/lib/chat/preferences";
import type { ChatPreference } from "#/types/chat-ui";

const EMPTY_PREFERENCES: Record<string, ChatPreference> = {};

let accountKey: string | null | undefined;
let preferences: Record<string, ChatPreference> = EMPTY_PREFERENCES;
const listeners = new Set<() => void>();

function ensure(accountJid: string | null) {
	if (accountKey === accountJid) return;
	accountKey = accountJid;
	preferences = loadChatPreferences(accountJid);
}

/** Shared, account-scoped chat preferences so every panel stays in sync. */
export function getChatPreferences(
	accountJid: string | null,
): Record<string, ChatPreference> {
	ensure(accountJid);
	return preferences;
}

export function getChatPreference(
	accountJid: string | null,
	jid: string,
): ChatPreference {
	return getChatPreferences(accountJid)[jid] ?? DEFAULT_CHAT_PREFERENCE;
}

export function getEmptyChatPreferences(): Record<string, ChatPreference> {
	return EMPTY_PREFERENCES;
}

export function subscribeChatPreferences(
	accountJid: string | null,
	listener: () => void,
): () => void {
	ensure(accountJid);
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export function updateChatPreference(
	accountJid: string | null,
	jid: string,
	patch: Partial<ChatPreference>,
): void {
	ensure(accountJid);
	preferences = {
		...preferences,
		[jid]: { ...(preferences[jid] ?? DEFAULT_CHAT_PREFERENCE), ...patch },
	};
	saveChatPreferences(accountJid, preferences);
	for (const listener of listeners) listener();
}
