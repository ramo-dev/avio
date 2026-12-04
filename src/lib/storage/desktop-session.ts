import type { Keychain } from "#/lib/storage/keychain";
import { desktopKeychain } from "#/lib/storage/keychain";
import type { SessionStore } from "#/types/store";

/**
 * Desktop session store: the JID and transport stay in localStorage, while the
 * XMPP password lives only in the OS keychain. Keychain access is attempted
 * once per session; a denied or unavailable keychain falls back to memory so
 * the user is not prompted on every reconnect.
 */
export function createDesktopSessionStore(
	base: SessionStore,
	keychain: Keychain = desktopKeychain,
	rememberPassword: () => boolean = () => true,
): SessionStore {
	let password: string | null = null;
	let persistedPassword: string | null = null;
	let keychainState: "unknown" | "available" | "unavailable" = "unknown";
	let queue: Promise<unknown> = Promise.resolve();

	function enqueue(task: () => Promise<unknown>): Promise<unknown> {
		const run = queue.then(task, task);
		queue = run.catch(() => undefined);
		return run;
	}

	function account(): string | null {
		return base.load()?.jid ?? null;
	}

	function unavailable() {
		keychainState = "unavailable";
	}

	async function ensureAvailable(): Promise<boolean> {
		if (!rememberPassword()) {
			keychainState = "unavailable";
			return false;
		}
		if (keychainState !== "unknown") return keychainState === "available";
		const available = await keychain.available().catch(() => false);
		keychainState = available ? "available" : "unavailable";
		return available;
	}

	function writeKeychain(next: string | null) {
		const jid = account();
		if (!jid || keychainState === "unavailable") return;
		if (next !== null && next === persistedPassword) return;
		enqueue(async () => {
			if (!(await ensureAvailable())) return;
			if (next === null) {
				await keychain.delete(jid);
				persistedPassword = null;
			} else {
				await keychain.set(jid, next);
				persistedPassword = next;
			}
		}).catch(unavailable);
	}

	return {
		load: () => base.load(),
		save: (session) => base.save(session),
		loadPassword: () => password,
		savePassword: (next) => {
			password = next;
			writeKeychain(next);
		},
		clearPassword: () => {
			password = null;
			writeKeychain(null);
		},
		clear: () => {
			password = null;
			writeKeychain(null);
			base.clear();
		},
		async ready() {
			const jid = account();
			if (!jid) return;
			const available = await ensureAvailable();
			if (!available) {
				// Unsigned/ad-hoc builds have no stable keychain identity. Keep
				// the password in memory and never show a login-keychain prompt.
				unavailable();
				const legacy = base.loadPassword();
				if (legacy) {
					password = legacy;
					base.clearPassword();
				}
				return;
			}
			try {
				password = await keychain.get(jid);
				keychainState = "available";
				persistedPassword = password;
				if (password) {
					base.clearPassword();
					return;
				}
			} catch {
				unavailable();
				return;
			}
			// Move a password left in sessionStorage by a previous build into the
			// keychain, then remove the plaintext copy.
			const legacy = base.loadPassword();
			if (!legacy) return;
			password = legacy;
			base.clearPassword();
			try {
				await keychain.set(jid, legacy);
				persistedPassword = legacy;
			} catch {
				unavailable();
			}
		},
	};
}
