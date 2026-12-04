import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { isDesktopShell } from "#/lib/platform/desktop-shell";

/** Extracts a bare JID from `xmpp:` and `avio://chat/` links. */
export function jidFromDeepLink(raw: string): string | null {
	const value = raw
		.replace(/^avio:\/\/(?:chat\/)?/i, "")
		.replace(/^xmpp:/i, "")
		.replace(/^\/+/, "")
		.split(/[?#]/)[0];
	if (!value) return null;
	const jid = decodeURIComponent(value);
	return /^[^@\s]+@[^@\s/]+$/.test(jid) ? jid : null;
}

/** Routes `xmpp:` and `avio://` links into the right conversation. */
export function useDeepLinks() {
	const navigate = useNavigate();
	useEffect(() => {
		if (!isDesktopShell()) return;
		let disposed = false;
		let unlisten: (() => void) | undefined;
		void import("@tauri-apps/plugin-deep-link").then(async (deepLink) => {
			if (disposed) return;
			unlisten = await deepLink.onOpenUrl((urls) => {
				for (const url of urls) {
					const jid = jidFromDeepLink(url);
					if (jid) {
						void navigate({ to: "/chat/$jid", params: { jid } });
						return;
					}
				}
			});
			const current = await deepLink.getCurrent();
			for (const url of current ?? []) {
				const jid = jidFromDeepLink(url);
				if (jid) {
					void navigate({ to: "/chat/$jid", params: { jid } });
					return;
				}
			}
		});
		return () => {
			disposed = true;
			unlisten?.();
		};
	}, [navigate]);
}
