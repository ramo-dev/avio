import { isDesktopShell } from "#/lib/platform/desktop-shell";

export type SystemNotificationPermission =
	| NotificationPermission
	| "prompt"
	| "unsupported";

export interface SystemNotificationOptions {
	title: string;
	body: string;
	/** Routing metadata used by the native click handler. */
	jid?: string;
	kind?: "direct" | "group";
	notificationId?: string;
	accountJid?: string;
	onClick?: () => void;
}

async function nativeNotifications() {
	return import("@tauri-apps/plugin-notification");
}

/**
 * One notification surface for the web and the Tauri shell.
 *
 * The desktop path uses the OS notification center. The web path keeps the
 * standard Notification API for the browser test harness.
 */
export const systemNotifications = {
	async permission(): Promise<SystemNotificationPermission> {
		if (isDesktopShell()) {
			try {
				const { isPermissionGranted } = await nativeNotifications();
				return (await isPermissionGranted()) ? "granted" : "prompt";
			} catch {
				return "unsupported";
			}
		}
		if (typeof Notification === "undefined") return "unsupported";
		return Notification.permission;
	},

	async request(): Promise<SystemNotificationPermission> {
		if (isDesktopShell()) {
			try {
				const { requestPermission } = await nativeNotifications();
				return await requestPermission();
			} catch {
				return "denied";
			}
		}
		if (typeof Notification === "undefined") return "unsupported";
		return Notification.requestPermission();
	},

	async show({
		title,
		body,
		jid,
		kind,
		notificationId,
		accountJid,
		onClick,
	}: SystemNotificationOptions): Promise<boolean> {
		if (isDesktopShell()) {
			try {
				const { isPermissionGranted, sendNotification } =
					await nativeNotifications();
				if (!(await isPermissionGranted())) return false;
				sendNotification({
					title,
					body,
					group: jid,
					extra: { jid, kind, notificationId, accountJid },
				});
				return true;
			} catch {
				return false;
			}
		}

		if (typeof Notification === "undefined") return false;
		if (Notification.permission !== "granted") return false;
		try {
			const notification = new Notification(title, { body, tag: jid });
			notification.onclick = () => {
				onClick?.();
				notification.close();
			};
			return true;
		} catch {
			return false;
		}
	},

	/** Subscribes to native notification clicks on desktop. */
	async onAction(
		handler: (payload: {
			jid?: string;
			kind?: "direct" | "group";
			notificationId?: string;
			accountJid?: string;
		}) => void,
	): Promise<() => void> {
		if (!isDesktopShell()) return () => undefined;
		try {
			const { onAction } = await nativeNotifications();
			const listener = await onAction((event) => {
				const extra = event.notification?.extra ?? {};
				const jid = typeof extra.jid === "string" ? extra.jid : undefined;
				const kind =
					extra.kind === "direct" || extra.kind === "group"
						? extra.kind
						: undefined;
				const notificationId =
					typeof extra.notificationId === "string"
						? extra.notificationId
						: undefined;
				const accountJid =
					typeof extra.accountJid === "string" ? extra.accountJid : undefined;
				handler({ jid, kind, notificationId, accountJid });
			});
			return () => listener.unregister();
		} catch {
			return () => undefined;
		}
	},
};
