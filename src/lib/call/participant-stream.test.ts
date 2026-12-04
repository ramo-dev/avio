import { describe, expect, it } from "vitest";
import {
	isSelfParticipant,
	participantStream,
} from "#/lib/call/participant-stream";
import type { CallParticipant } from "#/types/call";

const localStream = {} as MediaStream;
const remoteStream = {} as MediaStream;

describe("participantStream", () => {
	it("uses the local capture for the signed-in participant", () => {
		const self: CallParticipant = { jid: "alice@localhost", name: "You" };
		expect(isSelfParticipant(self, "alice@localhost")).toBe(true);
		expect(participantStream(self, "alice@localhost", localStream)).toBe(
			localStream,
		);
	});

	it("uses the participant's own remote track", () => {
		const peer: CallParticipant = {
			jid: "bob@localhost",
			name: "Bob",
			stream: remoteStream,
		};
		expect(isSelfParticipant(peer, "alice@localhost")).toBe(false);
		expect(participantStream(peer, "alice@localhost", localStream)).toBe(
			remoteStream,
		);
	});

	it("falls back to null when a remote track has not arrived", () => {
		const peer: CallParticipant = { jid: "bob@localhost", name: "Bob" };
		expect(participantStream(peer, "alice@localhost", localStream)).toBeNull();
	});
});
