import { describe, expect, it } from "vitest";
import { callHistoryMessages } from "#/lib/call/history";
import type { CallHistoryEntry } from "#/types/call";

const account = "alice@example.com";

describe("callHistoryMessages", () => {
	it("maps an outgoing call to a local timeline message", () => {
		const entries: CallHistoryEntry[] = [
			{
				id: "call-1",
				conversationJid: "bob@example.com",
				timestamp: 1_000,
				event: {
					direction: "outgoing",
					status: "ended",
					durationSeconds: 12,
				},
			},
		];

		const [message] = callHistoryMessages(account, entries);
		expect(message).toMatchObject({
			id: "call-1",
			conversationJid: "bob@example.com",
			from: account,
			to: "bob@example.com",
			direction: "outgoing",
			status: "delivered",
			body: "",
			call: entries[0].event,
		});
	});

	it("maps an incoming missed call", () => {
		const [message] = callHistoryMessages(account, [
			{
				id: "call-2",
				conversationJid: "bob@example.com",
				timestamp: 2_000,
				event: { direction: "incoming", status: "missed" },
			},
		]);

		expect(message).toMatchObject({
			from: "bob@example.com",
			to: account,
			direction: "incoming",
			call: { status: "missed" },
		});
	});
});
