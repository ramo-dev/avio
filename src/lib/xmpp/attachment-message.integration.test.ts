// Live check that an OOB-only attachment message still reaches the recipient
// with a body fallback. This is the shape other clients expect from XEP-0066.
import { describe, expect, it } from "vitest";
import { createMemoryRoomInviteRequestStore } from "#/lib/storage/room-invite-requests";
import { createMemoryRoomInviteStore } from "#/lib/storage/room-invites";
import { createMemoryRoomReactionStore } from "#/lib/storage/room-reactions";
import { createMemorySessionStore } from "#/lib/storage/session";
import { createStanzaAdapter } from "#/lib/xmpp/client";
import { createXmppStore } from "#/lib/xmpp/store";

const enabled = process.env.XMPP_INTEGRATION === "1";
const websocketUrl =
	process.env.XMPP_WEBSOCKET_URL ?? "ws://localhost:5280/xmpp-websocket";

describe.skipIf(!enabled)("attachment message delivery", () => {
	it("sends an OOB attachment with a URL fallback body", async () => {
		const alice = createTestStore();
		const bob = createTestStore();
		try {
			await alice.connect({
				jid: "alice@localhost",
				password: "alice123",
				websocketUrl,
			});
			await bob.connect({
				jid: "bob@localhost",
				password: "bob123",
				websocketUrl,
			});

			const url = "https://cdn.example.com/note.txt";
			await alice.sendMessage("bob@localhost", "", [
				{ id: "att-1", url, name: "note.txt", kind: "file" },
			]);

			const message = await waitFor(
				() =>
					bob
						.getState()
						.conversations["alice@localhost"]?.messages.find(
							(candidate) => candidate.attachments?.[0]?.name === "note.txt",
						),
				10_000,
			);
			expect(message.body).toBe(url);
			expect(message.attachments?.[0]?.name).toBe("note.txt");
		} finally {
			await Promise.allSettled([alice.disconnect(), bob.disconnect()]);
		}
	}, 30_000);
});

function createTestStore() {
	const adapter = createStanzaAdapter();
	return createXmppStore({
		adapter,
		uploader: {
			upload: async (file: File) => ({
				id: "test",
				url: "https://cdn.example.com/note.txt",
				name: file.name,
				kind: "file" as const,
				size: file.size,
			}),
		},
		roomReactionStore: createMemoryRoomReactionStore(),
		sessionStore: createMemorySessionStore(),
		roomInviteStore: createMemoryRoomInviteStore(),
		roomInviteRequestStore: createMemoryRoomInviteRequestStore(),
	} as unknown as Parameters<typeof createXmppStore>[0]);
}

async function waitFor<T>(
	check: () => T | undefined,
	timeoutMs: number,
): Promise<T> {
	const started = Date.now();
	while (Date.now() - started < timeoutMs) {
		const result = check();
		if (result) return result;
		await new Promise((resolve) => setTimeout(resolve, 50));
	}
	throw new Error("Timed out waiting for the attachment message");
}
