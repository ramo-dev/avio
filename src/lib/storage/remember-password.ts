const KEY = "avio.remember-password.v1";

/** Desktop password persistence is opt-in so unsigned builds never prompt. */
export function rememberPasswordEnabled(): boolean {
	if (typeof window === "undefined") return false;
	try {
		return window.localStorage.getItem(KEY) === "1";
	} catch {
		return false;
	}
}

export function setRememberPassword(enabled: boolean): void {
	if (typeof window === "undefined") return;
	try {
		if (enabled) window.localStorage.setItem(KEY, "1");
		else window.localStorage.removeItem(KEY);
	} catch {
		// Storage can be unavailable in private mode.
	}
}
