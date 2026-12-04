import { beforeEach, describe, expect, it } from "vitest";
import {
	appendCallHistory,
	clearConversationCallHistory,
	loadCallHistory,
} from "#/lib/storage/call-history";
import type { CallHistoryEntry } from "#/types/call";

const account = "alice@example.com";

function entry(overrides: Partial<CallHistoryEntry> = {}): CallHistoryEntry {
	return {
		id: "call-1",
		conversationJid: "bob@example.com",
		timestamp: 1_000,
		event: {
			direction: "incoming",
			status: "ended",
			durationSeconds: 42,
		},
		...overrides,
	};
}

beforeEach(() => {
	window.localStorage.clear();
});

describe("call history storage", () => {
	it("round-trips entries per account", () => {
		appendCallHistory(account, entry());
		expect(loadCallHistory(account)).toEqual([entry()]);
		expect(loadCallHistory("other@example.com")).toEqual([]);
	});

	it("replaces duplicate ids and keeps chronological order", () => {
		appendCallHistory(account, entry({ id: "call-2", timestamp: 2_000 }));
		appendCallHistory(account, entry({ id: "call-1", timestamp: 1_000 }));
		appendCallHistory(
			account,
			entry({
				id: "call-2",
				timestamp: 2_000,
				event: { direction: "incoming", status: "missed" },
			}),
		);

		expect(loadCallHistory(account).map((item) => item.id)).toEqual([
			"call-1",
			"call-2",
		]);
		expect(loadCallHistory(account)[1]?.event.status).toBe("missed");
	});

	it("ignores malformed persisted data", () => {
		window.localStorage.setItem(
			`avio:call-history:${account}`,
			JSON.stringify([{ id: "bad" }, { nope: true }]),
		);
		expect(loadCallHistory(account)).toEqual([]);
	});

	it("clears one conversation without touching the others", () => {
		appendCallHistory(account, entry());
		appendCallHistory(
			account,
			entry({ id: "call-2", conversationJid: "carol@example.com" }),
		);

		clearConversationCallHistory(account, "bob@example.com");
		expect(
			loadCallHistory(account).map((item) => item.conversationJid),
		).toEqual(["carol@example.com"]);
	});
});
