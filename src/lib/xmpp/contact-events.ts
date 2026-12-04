import type { Agent } from "stanza";
import { bareJid } from "#/lib/xmpp/jid";
import { mapRoster } from "#/lib/xmpp/stanza-mappers";
import type { XmppEvent } from "#/types/store";

/** Roster pushes and XEP-0191 block-list events. */
export function attachContactEvents(
	agent: Agent,
	emit: (event: XmppEvent) => void,
) {
	agent.on("roster:update", (event) => {
		const items = event.roster.items ?? [];
		for (const item of items) {
			if (item.subscription === "remove") {
				emit({ type: "roster-remove", jid: bareJid(item.jid) });
			}
		}
		const contacts = mapRoster(
			items.filter((item) => item.subscription !== "remove"),
		);
		if (contacts.length > 0) emit({ type: "roster", contacts });
	});

	agent.on("block", (event) => {
		emit({ type: "blocked", jids: event.jids.map((jid) => bareJid(jid)) });
	});

	agent.on("unblock", (event) => {
		emit({ type: "unblocked", jids: event.jids.map((jid) => bareJid(jid)) });
	});
}
