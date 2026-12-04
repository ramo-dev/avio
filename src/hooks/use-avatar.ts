import { useSyncExternalStore } from "react";
import { getCachedAvatar, subscribeAvatar } from "#/lib/profile/avatar-cache";

/** Avatar data URL cached for a JID (currently only the signed-in account). */
export function useAvatar(jid: string | null): string | null {
	return useSyncExternalStore(
		subscribeAvatar,
		() => getCachedAvatar(jid),
		() => null,
	);
}
