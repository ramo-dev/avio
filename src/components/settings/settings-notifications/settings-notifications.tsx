import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { SettingRow } from "#/components/settings/setting-row/setting-row";
import { SettingsSection } from "#/components/settings/settings-section/settings-section";
import { Switch } from "#/components/ui/switch";
import { useSettings } from "#/hooks/use-settings";
import { isDesktopShell } from "#/lib/platform/desktop-shell";
import {
	type SystemNotificationPermission,
	systemNotifications,
} from "#/lib/platform/notifications";
import {
	setNotificationPreviews,
	setNotificationsEnabled,
	setNotificationsWhenAway,
} from "#/lib/settings/notification-preferences";

export function SettingsNotifications() {
	const { notifications } = useSettings();
	const [permission, setPermission] =
		useState<SystemNotificationPermission>("prompt");

	useEffect(() => {
		let active = true;
		function refresh() {
			void systemNotifications.permission().then((next) => {
				if (!active) return;
				setPermission(next);
				if (next === "denied") setNotificationsEnabled(false);
			});
		}
		refresh();
		window.addEventListener("focus", refresh);
		document.addEventListener("visibilitychange", refresh);
		return () => {
			active = false;
			window.removeEventListener("focus", refresh);
			document.removeEventListener("visibilitychange", refresh);
		};
	}, []);

	async function toggleEnabled(enabled: boolean) {
		if (!enabled) {
			setNotificationsEnabled(false);
			return;
		}
		const current = await systemNotifications.permission();
		if (current === "unsupported") {
			toast.error("Notifications are not available in this build.");
			return;
		}
		if (current === "denied") {
			toast.error(blockedMessage());
			return;
		}

		const next =
			current === "granted" ? "granted" : await systemNotifications.request();
		setPermission(next);
		if (next !== "granted") {
			toast.error(
				next === "denied"
					? blockedMessage()
					: "Notification permission was not granted.",
			);
			return;
		}
		setNotificationsEnabled(true);
	}

	return (
		<SettingsSection
			title="Notifications"
			description="Show a system notification when a message arrives while Avio is in the background."
		>
			<SettingRow
				title="Desktop notifications"
				description={permissionText(permission)}
				control={
					<Switch
						aria-label="Desktop notifications"
						checked={notifications.enabled}
						onCheckedChange={(checked) => void toggleEnabled(checked)}
					/>
				}
			/>
			<SettingRow
				title="Message preview"
				description="Include the sender and message text in the notification."
				control={
					<Switch
						aria-label="Message preview"
						checked={notifications.previews}
						disabled={!notifications.enabled}
						onCheckedChange={setNotificationPreviews}
					/>
				}
			/>
			<SettingRow
				title="Notify while away"
				description="Keep showing system notifications when your status is Away, Busy, or Invisible."
				control={
					<Switch
						aria-label="Notify while away"
						checked={notifications.whenAway}
						disabled={!notifications.enabled}
						onCheckedChange={setNotificationsWhenAway}
					/>
				}
			/>
		</SettingsSection>
	);
}

function blockedMessage(): string {
	return isDesktopShell()
		? "Notifications are blocked in System Settings → Notifications → Avio."
		: "Notifications are blocked in your browser settings.";
}

function permissionText(permission: SystemNotificationPermission): string {
	if (permission === "granted") {
		return isDesktopShell()
			? "Notifications are enabled. If they do not appear, allow Avio in System Settings → Notifications."
			: "Notifications are allowed. Muted chats stay quiet.";
	}
	if (permission === "denied") {
		return blockedMessage();
	}
	if (permission === "unsupported") {
		return isDesktopShell()
			? "Native notifications are not available in this build."
			: "This browser does not expose the Notification API.";
	}
	return "You will be asked for permission when you enable this.";
}
