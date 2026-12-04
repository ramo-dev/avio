// @vitest-environment node

import { describe, expect, it, vi } from "vitest";
import { createDesktopSessionStore } from "#/lib/storage/desktop-session";
import type { Keychain } from "#/lib/storage/keychain";
import { createMemorySessionStore } from "#/lib/storage/session";

function keychain(overrides: Partial<Keychain> = {}): Keychain {
	return {
		available: vi.fn(async () => true),
		get: vi.fn(async () => null),
		set: vi.fn(async () => undefined),
		delete: vi.fn(async () => undefined),
		...overrides,
	};
}

async function flush() {
	await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("desktop session store", () => {
	it("loads the password from the keychain", async () => {
		const base = createMemorySessionStore({ jid: "alice@example.com" });
		const store = createDesktopSessionStore(
			base,
			keychain({ get: async () => "keychain-secret" }),
		);

		await store.ready?.();

		expect(store.loadPassword()).toBe("keychain-secret");
	});

	it("migrates a legacy sessionStorage password and removes it", async () => {
		const base = createMemorySessionStore(
			{ jid: "alice@example.com" },
			"legacy-secret",
		);
		const set = vi.fn(async () => undefined);
		const store = createDesktopSessionStore(base, keychain({ set }));

		await store.ready?.();

		expect(store.loadPassword()).toBe("legacy-secret");
		expect(set).toHaveBeenCalledWith("alice@example.com", "legacy-secret");
		expect(base.loadPassword()).toBeNull();
	});

	it("writes and deletes the keychain entry around a session", async () => {
		const base = createMemorySessionStore({ jid: "alice@example.com" });
		const set = vi.fn(async () => undefined);
		const remove = vi.fn(async () => undefined);
		const store = createDesktopSessionStore(
			base,
			keychain({ set, delete: remove }),
		);

		store.savePassword("secret");
		await flush();
		expect(set).toHaveBeenCalledWith("alice@example.com", "secret");

		store.clearPassword();
		await flush();
		expect(remove).toHaveBeenCalledWith("alice@example.com");
		expect(store.loadPassword()).toBeNull();

		store.savePassword("second");
		await flush();
		store.clear();
		await flush();
		expect(remove).toHaveBeenCalledWith("alice@example.com");
		expect(base.load()).toBeNull();
	});

	it("never writes the keychain on first login in an unsigned build", async () => {
		const base = createMemorySessionStore();
		const set = vi.fn(async () => undefined);
		const store = createDesktopSessionStore(
			base,
			keychain({ available: async () => false, set }),
		);

		store.save({ jid: "alice@example.com" });
		store.savePassword("secret");
		await flush();

		expect(set).not.toHaveBeenCalled();
		expect(store.loadPassword()).toBe("secret");
	});

	it("skips the keychain entirely in an unsigned build", async () => {
		const base = createMemorySessionStore(
			{ jid: "alice@example.com" },
			"legacy-secret",
		);
		const get = vi.fn(async () => null);
		const set = vi.fn(async () => undefined);
		const store = createDesktopSessionStore(
			base,
			keychain({ available: async () => false, get, set }),
		);

		await store.ready?.();

		expect(get).not.toHaveBeenCalled();
		expect(set).not.toHaveBeenCalled();
		expect(store.loadPassword()).toBe("legacy-secret");
		expect(base.loadPassword()).toBeNull();
	});

	it("stays unlocked in memory when the keychain is unavailable", async () => {
		const base = createMemorySessionStore({ jid: "alice@example.com" });
		const store = createDesktopSessionStore(
			base,
			keychain({ get: async () => Promise.reject(new Error("locked")) }),
		);

		await store.ready?.();

		expect(store.loadPassword()).toBeNull();
	});
});
