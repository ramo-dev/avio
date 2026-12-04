import { describe, expect, it } from "vitest";
import { createStoreHarness } from "#/lib/xmpp/store-test-harness";

const credentials = { jid: "alice@example.com", password: "secret" };

describe("outgoing attachment messages", () => {
	it("uses the attachment URL as a fallback body", async () => {
		const { store, sent } = createStoreHarness();
		await store.connect(credentials);

		const message = await store.sendMessage("bob@example.com", "", [
			{
				id: "att-1",
				url: "https://cdn.example.com/photo.png",
				name: "photo.png",
				kind: "image",
			},
		]);

		expect(sent[0]?.body).toBe("https://cdn.example.com/photo.png");
		expect(message?.body).toBe("https://cdn.example.com/photo.png");
	});
});
