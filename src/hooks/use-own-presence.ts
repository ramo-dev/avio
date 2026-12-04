import { useEffect } from "react";
import { useSettings } from "#/hooks/use-settings";
import { useXmppActions, useXmppState } from "#/hooks/xmpp/use-xmpp";

/**
 * Applies the saved presence whenever a session becomes connected, so the
 * chosen status survives reconnects and app restarts.
 */
export function useOwnPresence() {
	const { presence } = useSettings();
	const state = useXmppState();
	const actions = useXmppActions();
	const connected = state.connection.status === "connected";

	useEffect(() => {
		if (!connected) return;
		actions.setPresence(presence.show, presence.status);
	}, [actions, connected, presence.show, presence.status]);
}
