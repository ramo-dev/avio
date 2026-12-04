import { describe, expect, it } from "vitest";
import { callTargetJid } from "#/lib/call/target";

describe("callTargetJid", () => {
	it("uses the highest priority available resource", () => {
		expect(
			callTargetJid("bob@example.com", {
				"bob@example.com/phone": { show: "available", priority: 5 },
				"bob@example.com/web": { show: "available", priority: 10 },
				"bob@example.com/old": { show: "offline", priority: 99 },
			}),
		).toBe("bob@example.com/web");
	});

	it("prefers the most recent resource when priorities are equal", () => {
		expect(
			callTargetJid("bob@example.com", {
				"bob@example.com/old": { show: "available", priority: 0 },
				"bob@example.com/new": { show: "available", priority: 0 },
			}),
		).toBe("bob@example.com/new");
	});

	it("falls back to the bare JID when no resource is available", () => {
		expect(callTargetJid("bob@example.com", undefined)).toBe("bob@example.com");
		expect(callTargetJid("bob@example.com", {})).toBe("bob@example.com");
	});
});
