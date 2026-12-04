import { useCallback, useSyncExternalStore } from "react";
import { DEFAULT_CHAT_PREFERENCE } from "#/lib/chat/preferences";
import {
	getChatPreferences,
	getEmptyChatPreferences,
	subscribeChatPreferences,
	updateChatPreference,
} from "#/lib/chat/preferences-store";
import type { ChatPreference } from "#/types/chat-ui";

export function useChatPreferences(accountJid: string | null) {
	const preferences = useSyncExternalStore(
		useCallback(
			(listener: () => void) => subscribeChatPreferences(accountJid, listener),
			[accountJid],
		),
		useCallback(() => getChatPreferences(accountJid), [accountJid]),
		getEmptyChatPreferences,
	);

	const getPreference = useCallback(
		(jid: string): ChatPreference =>
			preferences[jid] ?? DEFAULT_CHAT_PREFERENCE,
		[preferences],
	);

	const updatePreference = useCallback(
		(jid: string, patch: Partial<ChatPreference>) => {
			updateChatPreference(accountJid, jid, patch);
		},
		[accountJid],
	);

	return { getPreference, updatePreference };
}
