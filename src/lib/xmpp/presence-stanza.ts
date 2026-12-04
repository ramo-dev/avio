import type * as StanzaProtocol from "stanza/protocol";
import type { OwnPresenceShow } from "#/types/xmpp";

/** Maps the app's presence choices to XMPP presence stanzas. */
export function presenceStanza(
	show: OwnPresenceShow,
	status?: string,
): StanzaProtocol.Presence {
	const text = status?.trim();
	if (show === "invisible") return { type: "unavailable" };
	if (show === "away") return { show: "away", status: text || undefined };
	if (show === "busy") return { show: "dnd", status: text || undefined };
	return { status: text || undefined };
}
