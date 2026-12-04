import { useCallback, useEffect } from "react";
import { callHistoryMessages } from "#/lib/call/history";
import { appendCallHistory, loadCallHistory } from "#/lib/storage/call-history";
import type { CallEvent, CallSession } from "#/types/call";
import type { XmppStore } from "#/types/store";
import type { ConnectionStatus } from "#/types/xmpp";

function newId(): string {
	return globalThis.crypto?.randomUUID?.() ?? String(Date.now());
}

export function useCallHistory(
	accountJid: string | null,
	connectionStatus: ConnectionStatus,
	actions: XmppStore,
) {
	const record = useCallback(
		(session: CallSession, callEvent: CallEvent) => {
			if (!accountJid) return;
			const outgoing = session.direction === "outgoing";
			const id = newId();
			const timestamp = Date.now();
			actions.addMessage({
				id,
				conversationJid: session.peerJid,
				from: outgoing ? accountJid : session.peerJid,
				to: outgoing ? session.peerJid : accountJid,
				body: "",
				timestamp,
				direction: session.direction,
				status: "delivered",
				call: callEvent,
			});
			appendCallHistory(accountJid, {
				id,
				conversationJid: session.peerJid,
				timestamp,
				event: callEvent,
				group: session.group,
			});
		},
		[accountJid, actions],
	);

	useEffect(() => {
		if (!accountJid || connectionStatus !== "connected") return;
		const entries = loadCallHistory(accountJid);
		if (entries.length === 0) return;
		actions.addHistory(callHistoryMessages(accountJid, entries));
	}, [accountJid, actions, connectionStatus]);

	return record;
}
