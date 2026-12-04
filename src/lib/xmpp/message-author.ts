import { bareJid, jidResource } from "#/lib/xmpp/jid";
import type { ChatMessage } from "#/types/chat";

/**
 * XEP-0308 requires a correction to come from the same author as the target
 * message. Group messages are attributed by occupant nick; direct messages by
 * bare JID, so a correction from another own resource still applies.
 */
export function sameMessageAuthor(
	message: ChatMessage,
	senderJid: string,
): boolean {
	if (!senderJid) return false;
	if (message.senderNick) {
		const senderNick = jidResource(senderJid);
		return Boolean(senderNick && senderNick === message.senderNick);
	}
	return (
		bareJid(message.from).toLowerCase() === bareJid(senderJid).toLowerCase()
	);
}
