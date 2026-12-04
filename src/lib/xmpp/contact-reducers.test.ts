import { describe, expect, it } from "vitest";
import { reduceContactEvent } from "#/lib/xmpp/contact-reducers";
import { createInitialState } from "#/lib/xmpp/initial-state";

function stateWithContact() {
	const state = createInitialState();
	return {
		...state,
		contacts: {
			"bob@example.org": {
				jid: "bob@example.org",
				name: "Bob",
				subscription: "both" as const,
				groups: [],
				presence: { show: "available" as const, priority: 0 },
			},
		},
	};
}

describe("contact reducers", () => {
	it("renames a contact without dropping presence", () => {
		const next = reduceContactEvent(stateWithContact(), {
			type: "roster-name",
			jid: "bob@example.org",
			name: "Robert",
		});

		expect(next.contacts["bob@example.org"]?.name).toBe("Robert");
		expect(next.contacts["bob@example.org"]?.presence.show).toBe("available");
	});

	it("removes a contact", () => {
		const next = reduceContactEvent(stateWithContact(), {
			type: "roster-remove",
			jid: "bob@example.org",
		});

		expect(next.contacts["bob@example.org"]).toBeUndefined();
	});

	it("tracks blocked and unblocked JIDs once each", () => {
		const blocked = reduceContactEvent(stateWithContact(), {
			type: "blocked",
			jids: ["bob@example.org", "bob@example.org"],
		});
		expect(blocked.blockedJids).toEqual(["bob@example.org"]);

		const unblocked = reduceContactEvent(blocked, {
			type: "unblocked",
			jids: ["bob@example.org"],
		});
		expect(unblocked.blockedJids).toEqual([]);
	});
});
