import { describe, expect, it } from "vitest";
import { presenceStanza } from "#/lib/xmpp/presence-stanza";

describe("presenceStanza", () => {
	it("maps online and trims the status message", () => {
		expect(presenceStanza("online", "  At lunch  ")).toEqual({
			status: "At lunch",
		});
	});

	it("maps away and busy to XMPP show values", () => {
		expect(presenceStanza("away", "BRB")).toEqual({
			show: "away",
			status: "BRB",
		});
		expect(presenceStanza("busy")).toEqual({
			show: "dnd",
			status: undefined,
		});
	});

	it("sends unavailable for invisible", () => {
		expect(presenceStanza("invisible", "ignored")).toEqual({
			type: "unavailable",
		});
	});
});
