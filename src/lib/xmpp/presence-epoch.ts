import { OFFLINE_PRESENCE } from "#/lib/xmpp/presence";
import type { XmppState } from "#/types/store";

/**
 * A reconnect starts a new presence epoch: the server will not replay
 * `unavailable` for contacts who left during the outage, so every contact and
 * typing flag must be reset before fresh presence arrives.
 */
export function resetPresenceEpoch(state: XmppState): XmppState {
	const contacts = Object.fromEntries(
		Object.entries(state.contacts).map(([jid, contact]) => [
			jid,
			{ ...contact, presence: OFFLINE_PRESENCE },
		]),
	);
	const conversations = Object.fromEntries(
		Object.entries(state.conversations).map(([jid, conversation]) => [
			jid,
			conversation.typing ? { ...conversation, typing: false } : conversation,
		]),
	);
	return { ...state, contacts, presences: {}, conversations };
}
