import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useSettings } from "#/hooks/use-settings";
import { useXmppState } from "#/hooks/xmpp/use-xmpp";
import { loadChatPreferences } from "#/lib/chat/preferences";
import {
	addNotification,
	clearNotifications,
	markNotificationRead,
} from "#/lib/notifications/store";
import { isDesktopShell } from "#/lib/platform/desktop-shell";
import { systemNotifications } from "#/lib/platform/notifications";
import { displayJidName } from "#/lib/xmpp/jid";

export function NotificationBridge() {
	const state = useXmppState();
	const { notifications, presence } = useSettings();
	const away = presence.show !== "online";
	const navigate = useNavigate();
	const seen = useRef<Set<string>>(new Set());
	const seenInvites = useRef<Set<string>>(new Set());
	const seeded = useRef(false);
	const [mountedAt] = useState(() => Date.now());

	// Notification previews are a signed-in convenience. Clear the account's
	// records when the session ends or another account takes over this tab.
	useEffect(() => {
		const accountJid = state.account?.bareJid;
		if (!accountJid) return;
		return () => {
			clearNotifications(accountJid);
			if (isDesktopShell()) {
				void import("@tauri-apps/plugin-notification")
					.then(({ removeAllActive }) => removeAllActive())
					.catch(() => undefined);
			}
		};
	}, [state.account?.bareJid]);

	const accountJid = state.account?.bareJid ?? null;

	useEffect(() => {
		let dispose: () => void = () => undefined;
		void systemNotifications
			.onAction(async ({ jid, kind, notificationId, accountJid: source }) => {
				if (!jid) return;
				if (source && source !== accountJid) return;
				if (notificationId && accountJid) {
					markNotificationRead(accountJid, notificationId);
				}
				if (isDesktopShell()) {
					try {
						const { getCurrentWindow } = await import("@tauri-apps/api/window");
						const window = getCurrentWindow();
						await window.show();
						await window.unminimize();
						await window.setFocus();
					} catch {
						// Clicking still navigates if the window API is unavailable.
					}
				} else {
					window.focus();
				}
				if (kind === "group") {
					void navigate({ to: "/chat/group/$room", params: { room: jid } });
				} else {
					void navigate({ to: "/chat/$jid", params: { jid } });
				}
			})
			.then((unlisten) => {
				dispose = unlisten;
			});
		return () => dispose();
	}, [accountJid, navigate]);

	useEffect(() => {
		if (!accountJid) return;
		seen.current = new Set();
		seenInvites.current = new Set();
		seeded.current = false;
	}, [accountJid]);

	useEffect(() => {
		const firstPass = !seeded.current;
		const accountJid = state.account?.bareJid ?? null;
		const preferences = accountJid ? loadChatPreferences(accountJid) : {};
		const visible =
			document.visibilityState === "visible" && document.hasFocus();

		function openConversation(jid: string, kind: "direct" | "group") {
			window.focus();
			if (kind === "group") {
				void navigate({ to: "/chat/group/$room", params: { room: jid } });
			} else {
				void navigate({ to: "/chat/$jid", params: { jid } });
			}
		}

		function showSystemNotification(
			title: string,
			body: string,
			jid: string,
			kind: "direct" | "group",
			notificationId: string,
			onClick: () => void,
		) {
			if (!notifications.enabled) return;
			void systemNotifications.show({
				title,
				body,
				jid,
				kind,
				notificationId,
				accountJid: accountJid ?? undefined,
				onClick,
			});
		}

		for (const [jid, conversation] of Object.entries(state.conversations)) {
			for (const message of conversation.messages) {
				const seenKey = `${jid}:${message.id}`;
				if (seen.current.has(seenKey)) continue;
				seen.current.add(seenKey);

				if (firstPass) continue;
				if (message.direction !== "incoming") continue;
				if (message.timestamp < mountedAt - 5_000) continue;

				const preference = preferences[jid];
				if (preference?.muted || preference?.archived) continue;

				const senderName =
					conversation.kind === "group"
						? (conversation.title ?? jid)
						: displayJidName(jid, state.contacts[jid]?.name);
				const preview =
					message.body.trim() ||
					message.attachments?.[0]?.name ||
					"New message";
				const name = notifications.previews
					? senderName
					: conversation.kind === "group"
						? "New group message"
						: "New message";
				const body = notifications.previews ? preview : "Open Avio to read it.";

				if (!(visible && state.activeJid === jid)) {
					addNotification(accountJid, {
						id: `${jid}:${message.id}`,
						jid,
						kind: conversation.kind,
						name,
						body,
						timestamp: message.timestamp,
						read: false,
					});
				}

				if (visible) continue;
				if (away && !notifications.whenAway) continue;
				showSystemNotification(
					name,
					body,
					jid,
					conversation.kind,
					`${jid}:${message.id}`,
					() => openConversation(jid, conversation.kind),
				);
			}
		}

		for (const request of state.roomInviteRequests) {
			const requestKey = `${request.roomJid}:${request.receivedAt}`;
			if (seenInvites.current.has(requestKey)) continue;
			seenInvites.current.add(requestKey);
			if (firstPass) continue;
			const preference = preferences[request.roomJid];
			if (preference?.muted || preference?.archived) continue;

			const title = notifications.previews
				? `Invited to ${request.roomName}`
				: "New group invite";
			const body = notifications.previews
				? request.reason || "You were invited to this group chat."
				: "Open Avio to review the invitation.";
			addNotification(accountJid, {
				id: `invite:${requestKey}`,
				jid: request.roomJid,
				kind: "group",
				name: title,
				body,
				timestamp: request.receivedAt,
				read: false,
				invite: true,
			});
			if (!visible) {
				if (!away || notifications.whenAway) {
					showSystemNotification(
						title,
						body,
						request.roomJid,
						"group",
						`invite:${requestKey}`,
						() => {
							window.focus();
							void navigate({ to: "/chat" });
						},
					);
				}
			}
		}

		seeded.current = true;
	}, [away, mountedAt, navigate, notifications, state]);

	return null;
}
