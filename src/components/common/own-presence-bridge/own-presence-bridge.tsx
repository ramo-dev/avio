import { useOwnPresence } from "#/hooks/use-own-presence";
import { useOwnProfile } from "#/hooks/use-own-profile";

export function OwnPresenceBridge() {
	useOwnPresence();
	useOwnProfile();
	return null;
}
