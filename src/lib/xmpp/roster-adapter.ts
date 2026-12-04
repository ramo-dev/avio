import type { Agent } from "stanza";
import { createXmppError } from "#/lib/xmpp/errors";
import { bareJid } from "#/lib/xmpp/jid";
import { mapRoster } from "#/lib/xmpp/stanza-mappers";
import type { Contact } from "#/types/chat";

export function createRosterAdapter(getClient: () => Agent | null) {
	function requireClient(): Agent {
		const client = getClient();
		if (!client) throw createXmppError("not-connected");
		return client;
	}

	return {
		async getRoster(): Promise<Contact[]> {
			const client = getClient();
			if (!client) return [];
			const roster = await client.getRoster();
			return mapRoster(roster.items ?? []);
		},

		async addContact(jid: string) {
			requireClient().subscribe(jid);
		},

		async acceptSubscription(jid: string) {
			const client = requireClient();
			client.acceptSubscription(jid);
			// Granting presence is one direction only; ask for theirs in return so
			// both sides see each other online. This is the usual mutual-subscription
			// behavior for a contact request.
			client.subscribe(jid);
		},

		async renameContact(jid: string, name: string) {
			const trimmed = name.trim();
			await requireClient().updateRosterItem({
				jid,
				name: trimmed,
				subscription: "none",
			});
		},

		async removeContact(jid: string) {
			await requireClient().removeRosterItem(jid);
		},

		async blockContact(jid: string) {
			await requireClient().block(jid);
		},

		async unblockContact(jid: string) {
			await requireClient().unblock(jid);
		},

		async getBlockedContacts(): Promise<string[]> {
			const list = await requireClient().getBlocked();
			return (list.jids ?? []).map((jid) => bareJid(jid));
		},
	};
}
