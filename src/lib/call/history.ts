import type { CallHistoryEntry } from "#/types/call";
import type { ChatMessage } from "#/types/chat";

/** Rebuilds local call rows as ordinary timeline messages. */
export function callHistoryMessages(
	accountJid: string,
	entries: CallHistoryEntry[],
): ChatMessage[] {
	return entries.map((entry) => {
		const outgoing = entry.event.direction === "outgoing";
		return {
			id: entry.id,
			conversationJid: entry.conversationJid,
			from: outgoing ? accountJid : entry.conversationJid,
			to: outgoing ? entry.conversationJid : accountJid,
			body: "",
			timestamp: entry.timestamp,
			direction: entry.event.direction,
			status: "delivered",
			senderNick: entry.group ? "call" : undefined,
			call: entry.event,
		};
	});
}
