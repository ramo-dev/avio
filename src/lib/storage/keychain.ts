import { invoke } from "@tauri-apps/api/core";

/** The fixed Tauri command surface for the OS keychain. */
export interface Keychain {
	/** False for ad-hoc/unsigned builds, where macOS prompts on every change. */
	available(): Promise<boolean>;
	get(account: string): Promise<string | null>;
	set(account: string, password: string): Promise<void>;
	delete(account: string): Promise<void>;
}

export const desktopKeychain: Keychain = {
	available: () => invoke<boolean>("keychain_available"),
	get: (account) => invoke<string | null>("keychain_get", { account }),
	set: async (account, password) => {
		await invoke("keychain_set", { account, password });
	},
	delete: async (account) => {
		await invoke("keychain_delete", { account });
	},
};
