import type { PresenceState } from "#/types/xmpp";

/** Jingle IQs must address a specific resource, not the bare account JID. */
export function callTargetJid(
	peerJid: string,
	presences: Record<string, PresenceState> | undefined,
): string {
	if (!presences) return peerJid;
	const resources = Object.entries(presences)
		.filter(([, presence]) => presence.show !== "offline")
		// The presence map is rebuilt as resources announce themselves; the
		// last entry is the most recent one when priorities are equal.
		.reverse()
		.sort((left, right) => right[1].priority - left[1].priority);
	return resources[0]?.[0] ?? peerJid;
}
