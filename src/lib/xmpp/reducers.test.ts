import { describe, expect, it } from "vitest";
import { createInitialState, reduceEvent } from "#/lib/xmpp/reducers";

describe("connection presence epoch", () => {
	it("clears stale presence and typing on reconnect", () => {
		let state = createInitialState();
		state = reduceEvent(state, {
			type: "connection",
			status: "connected",
			jid: "alice@example.com",
		});
		state = reduceEvent(state, {
			type: "presence",
			jid: "bob@example.com/phone",
			presence: { show: "available", status: "Here", priority: 0 },
		});
		state = {
			...state,
			conversations: {
				"bob@example.com": {
					jid: "bob@example.com",
					kind: "direct",
					messages: [],
					unread: 0,
					typing: true,
					lastActivity: 0,
				},
			},
		};

		state = reduceEvent(state, { type: "connection", status: "reconnecting" });
		expect(state.presences).toEqual({});
		expect(state.contacts["bob@example.com"]?.presence.show).toBe("offline");
		expect(state.conversations["bob@example.com"]?.typing).toBe(false);

		state = reduceEvent(state, {
			type: "connection",
			status: "connected",
			jid: "alice@example.com",
		});
		expect(state.presences).toEqual({});
	});
});
