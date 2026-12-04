import type { Contact } from "#/types/chat";
import type { XmppState } from "#/types/store";

/** Drops roster results that arrive after the session they belong to ended. */
export function rosterForSession(
	state: XmppState,
	accountJid: string,
	contacts: Contact[],
): Contact[] | null {
	if (state.account?.bareJid !== accountJid) return null;
	if (state.connection.status !== "connected") return null;
	return contacts.length > 0 ? contacts : null;
}
