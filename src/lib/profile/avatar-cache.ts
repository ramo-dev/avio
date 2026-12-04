const PREFIX = "avio.profile.avatar.v1:";
const MAX_DATA_URL = 512 * 1024;

const cache = new Map<string, string | null>();
const listeners = new Set<() => void>();

function storageKey(jid: string) {
	return `${PREFIX}${jid}`;
}

function read(jid: string): string | null {
	if (typeof window === "undefined") return null;
	try {
		const value = window.localStorage.getItem(storageKey(jid));
		return value && value.length <= MAX_DATA_URL ? value : null;
	} catch {
		return null;
	}
}

export function getCachedAvatar(jid: string | null): string | null {
	if (!jid) return null;
	if (!cache.has(jid)) cache.set(jid, read(jid));
	return cache.get(jid) ?? null;
}

export function setCachedAvatar(
	jid: string | null,
	dataUrl: string | null,
): void {
	if (!jid) return;
	const next = dataUrl && dataUrl.length <= MAX_DATA_URL ? dataUrl : null;
	cache.set(jid, next);
	try {
		if (next) window.localStorage.setItem(storageKey(jid), next);
		else window.localStorage.removeItem(storageKey(jid));
	} catch {
		// Quota or private mode keeps the in-memory copy.
	}
	for (const listener of listeners) listener();
}

export function subscribeAvatar(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}
