import { describe, expect, it, vi } from "vitest";
import type { OmemoContextValue } from "#/providers/omemo-provider";
import type { XmppStore } from "#/types/store";
import { createComposerSend } from "./use-composer-send";

function createOptions(overrides: {
	body: string;
	sendMessage?: ReturnType<typeof vi.fn>;
}) {
	const sendMessage = overrides.sendMessage ?? vi.fn();
	return {
		jid: "bob@example.org",
		encryptionEnabled: false,
		encryptionAttention: null,
		omemo: {} as OmemoContextValue,
		actions: { sendMessage } as unknown as XmppStore,
		staged: [],
		markUploading: vi.fn(),
		resetUploading: vi.fn(),
		clear: vi.fn(),
		setProgress: vi.fn(),
		body: overrides.body,
		setBody: vi.fn(),
		setFallbackBody: vi.fn(),
		contextActive: false,
		replyTo: null,
		onContextDone: vi.fn(),
		draftBeforeEdit: { current: "" },
		sendMessage,
	};
}

describe("createComposerSend", () => {
	it("ignores whitespace-only messages", async () => {
		const options = createOptions({ body: "   \n\t " });

		await createComposerSend(options)();

		expect(options.sendMessage).not.toHaveBeenCalled();
		expect(options.setBody).not.toHaveBeenCalled();
	});

	it("sends trimmed-empty checks but keeps the original body", async () => {
		const options = createOptions({ body: "  hello  " });

		await createComposerSend(options)();

		expect(options.sendMessage).toHaveBeenCalledWith(
			"bob@example.org",
			"  hello  ",
			undefined,
			undefined,
		);
		expect(options.setBody).toHaveBeenCalledWith("");
	});
});
