import { normalizeXmppError } from "#/lib/xmpp/errors";
import { bareJid } from "#/lib/xmpp/jid";
import type { XmppAdapter, XmppEvent } from "#/types/store";
import type { XmppError } from "#/types/xmpp";

/** Roster and block-list operations shared by the store and the contact panel. */
export function createContactActions(
	adapter: XmppAdapter,
	emit: (event: XmppEvent) => void,
	setError: (error: XmppError) => void,
) {
	return {
		getProfile: () => adapter.getProfile(),
		saveProfile: (profile: Parameters<typeof adapter.saveProfile>[0]) =>
			adapter.saveProfile(profile),

		async renameContact(jid: string, name: string) {
			const contactJid = bareJid(jid);
			const trimmed = name.trim();
			try {
				await adapter.renameContact(contactJid, trimmed);
				emit({
					type: "roster-name",
					jid: contactJid,
					name: trimmed.length > 0 ? trimmed : undefined,
				});
			} catch (error) {
				setError(normalizeXmppError(error, "unknown"));
			}
		},

		async removeContact(jid: string) {
			const contactJid = bareJid(jid);
			try {
				await adapter.removeContact(contactJid);
				emit({ type: "roster-remove", jid: contactJid });
			} catch (error) {
				setError(normalizeXmppError(error, "unknown"));
			}
		},

		async blockContact(jid: string) {
			const contactJid = bareJid(jid);
			try {
				await adapter.blockContact(contactJid);
				emit({ type: "blocked", jids: [contactJid] });
			} catch (error) {
				setError(normalizeXmppError(error, "unknown"));
			}
		},

		async unblockContact(jid: string) {
			const contactJid = bareJid(jid);
			try {
				await adapter.unblockContact(contactJid);
				emit({ type: "unblocked", jids: [contactJid] });
			} catch (error) {
				setError(normalizeXmppError(error, "unknown"));
			}
		},
	};
}
