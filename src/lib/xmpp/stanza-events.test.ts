// @vitest-environment node

import { EventEmitter } from "node:events";
import type { Agent } from "stanza";
import { describe, expect, it } from "vitest";
import { attachStanzaEvents } from "#/lib/xmpp/stanza-events";
import type { XmppEvent } from "#/types/store";

function harness() {
	const agent = new EventEmitter();
	const events: XmppEvent[] = [];
	attachStanzaEvents(agent as unknown as Agent, {
		emit: (event) => events.push(event),
		getAccountBareJid: () => "alice@example.com",
		getRoomNick: () => "alice",
		onSessionStarted: () => undefined,
		onAuthFailed: () => undefined,
		onStreamError: () => undefined,
		onDisconnected: () => undefined,
	});
	return { agent, events };
}

describe("attachStanzaEvents", () => {
	it("marks a message failed when the transport rejects it", () => {
		const { agent, events } = harness();
		agent.emit("stanza:failed", {
			kind: "message",
			stanza: { id: "m1", type: "chat", body: "Hi" },
		});
		expect(events).toEqual([
			{
				type: "message-status",
				id: "m1",
				stanzaId: "m1",
				status: "failed",
			},
		]);
	});

	it("does not fail a stanza hibernated for stream resumption", () => {
		const { agent, events } = harness();
		agent.emit("stanza:hibernated", {
			kind: "message",
			stanza: { id: "m1", type: "chat", body: "Hi" },
		});
		expect(events).toEqual([]);
	});

	it("normalizes incoming chat messages", () => {
		const { agent, events } = harness();
		agent.emit("chat", {
			id: "m2",
			from: "bob@example.com/phone",
			to: "alice@example.com/web",
			type: "chat",
			body: "Hello",
		});
		expect(events[0]).toMatchObject({
			type: "message",
			message: {
				id: "m2",
				body: "Hello",
				direction: "incoming",
				conversationJid: "bob@example.com",
			},
		});
	});
});
