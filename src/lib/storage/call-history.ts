import type { CallEvent, CallHistoryEntry } from "#/types/call";

const STORAGE_PREFIX = "avio:call-history:";
const MAX_ENTRIES = 200;
const DIRECTIONS = new Set(["incoming", "outgoing"]);
const STATUSES = new Set(["active", "ended", "missed", "failed", "declined"]);

function storage(): Storage | null {
	if (typeof window === "undefined") return null;
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}

function storageKey(accountJid: string): string {
	return `${STORAGE_PREFIX}${accountJid.trim().toLowerCase()}`;
}

function isCallEvent(value: unknown): value is CallEvent {
	if (!value || typeof value !== "object") return false;
	const event = value as Record<string, unknown>;
	if (
		typeof event.direction !== "string" ||
		!DIRECTIONS.has(event.direction) ||
		typeof event.status !== "string" ||
		!STATUSES.has(event.status)
	) {
		return false;
	}
	return (
		event.durationSeconds === undefined ||
		(typeof event.durationSeconds === "number" &&
			Number.isFinite(event.durationSeconds))
	);
}

function isCallHistoryEntry(value: unknown): value is CallHistoryEntry {
	if (!value || typeof value !== "object") return false;
	const entry = value as Record<string, unknown>;
	return (
		typeof entry.id === "string" &&
		entry.id.length > 0 &&
		typeof entry.conversationJid === "string" &&
		entry.conversationJid.length > 0 &&
		typeof entry.timestamp === "number" &&
		Number.isFinite(entry.timestamp) &&
		(entry.group === undefined || typeof entry.group === "boolean") &&
		isCallEvent(entry.event)
	);
}

export function loadCallHistory(accountJid: string): CallHistoryEntry[] {
	const store = storage();
	if (!store) return [];
	try {
		const raw = store.getItem(storageKey(accountJid));
		if (!raw) return [];
		const parsed: unknown = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed
			.filter(isCallHistoryEntry)
			.sort((left, right) => left.timestamp - right.timestamp)
			.slice(-MAX_ENTRIES);
	} catch {
		return [];
	}
}

export function appendCallHistory(
	accountJid: string,
	entry: CallHistoryEntry,
): void {
	const store = storage();
	if (!store) return;
	const entries = loadCallHistory(accountJid).filter(
		(existing) => existing.id !== entry.id,
	);
	entries.push(entry);
	entries.sort((left, right) => left.timestamp - right.timestamp);
	try {
		store.setItem(
			storageKey(accountJid),
			JSON.stringify(entries.slice(-MAX_ENTRIES)),
		);
	} catch {
		// Storage can be full or disabled; call history is best-effort.
	}
}

export function clearConversationCallHistory(
	accountJid: string,
	conversationJid: string,
): void {
	const store = storage();
	if (!store) return;
	const entries = loadCallHistory(accountJid).filter(
		(entry) => entry.conversationJid !== conversationJid,
	);
	try {
		store.setItem(storageKey(accountJid), JSON.stringify(entries));
	} catch {
		// Storage can be full or disabled; call history is best-effort.
	}
}
