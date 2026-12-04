import type { Agent } from "stanza";
import type * as StanzaProtocol from "stanza/protocol";
import { bareJid } from "#/lib/xmpp/jid";
import type { ChatMessage } from "#/types/chat";

export function sendReactionStanza(
	agent: Agent,
	to: string,
	messageId: string,
	reactions: string[],
	roomType: "chat" | "groupchat" = "chat",
): void {
	agent.sendMessage({
		to: bareJid(to),
		type: roomType,
		reactions: { id: messageId, reactions },
	});
}

export function sendForwardedStanza(
	agent: Agent,
	to: string,
	source: ChatMessage,
	id?: string,
): void {
	const links = source.attachments?.map((attachment) => ({
		url: attachment.url,
		description: attachment.name,
	}));
	const body = source.body || links?.[0]?.url || "";
	const forwarded: StanzaProtocol.Message = {
		id: source.stanzaId ?? source.id,
		from: source.from,
		to: source.to,
		type: "chat",
		body,
		links,
	};
	agent.sendMessage({
		to: bareJid(to),
		id,
		type: "chat",
		body,
		links,
		forward: { message: forwarded },
	});
}
