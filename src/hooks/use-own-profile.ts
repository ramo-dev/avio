import { useEffect } from "react";
import { useXmppActions, useXmppState } from "#/hooks/xmpp/use-xmpp";
import { setCachedAvatar } from "#/lib/profile/avatar-cache";

/** Refreshes the local avatar cache once per connected session. */
export function useOwnProfile() {
	const state = useXmppState();
	const actions = useXmppActions();
	const accountJid = state.account?.bareJid ?? null;
	const connected = state.connection.status === "connected";

	useEffect(() => {
		if (!accountJid || !connected) return;
		let active = true;
		void actions
			.getProfile()
			.then((profile) => {
				if (active) setCachedAvatar(accountJid, profile.avatar);
			})
			.catch(() => undefined);
		return () => {
			active = false;
		};
	}, [accountJid, actions, connected]);
}
