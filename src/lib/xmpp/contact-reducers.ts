import type { XmppState } from "#/types/store";
import type { XmppEvent } from "#/types/xmpp-events";

type ContactEvent = Extract<
	XmppEvent,
	{ type: "roster-name" | "roster-remove" | "blocked" | "unblocked" }
>;

export function reduceContactEvent(
	state: XmppState,
	event: ContactEvent,
): XmppState {
	switch (event.type) {
		case "roster-name":
			return reduceRosterName(state, event.jid, event.name);
		case "roster-remove":
			return reduceRosterRemove(state, event.jid);
		case "blocked":
			return reduceBlocked(state, event.jids);
		case "unblocked":
			return reduceUnblocked(state, event.jids);
	}
}

export function reduceRosterName(
	state: XmppState,
	jid: string,
	name?: string,
): XmppState {
	const contact = state.contacts[jid];
	if (!contact) return state;
	return {
		...state,
		contacts: { ...state.contacts, [jid]: { ...contact, name } },
	};
}

export function reduceRosterRemove(state: XmppState, jid: string): XmppState {
	if (!state.contacts[jid]) return state;
	const contacts = { ...state.contacts };
	delete contacts[jid];
	return { ...state, contacts };
}

export function reduceBlocked(state: XmppState, jids: string[]): XmppState {
	const blocked = new Set([...state.blockedJids, ...jids]);
	return { ...state, blockedJids: [...blocked] };
}

export function reduceUnblocked(state: XmppState, jids: string[]): XmppState {
	const blocked = new Set(state.blockedJids);
	for (const jid of jids) blocked.delete(jid);
	return { ...state, blockedJids: [...blocked] };
}
