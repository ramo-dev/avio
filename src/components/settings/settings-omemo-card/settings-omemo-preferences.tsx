import { useEffect, useRef } from "react";
import { toast } from "react-hot-toast";
import { SettingRow } from "#/components/settings/setting-row/setting-row";
import { Switch } from "#/components/ui/switch";
import { useSettings } from "#/hooks/use-settings";
import {
	setBlindTrust,
	setDefaultEncryption,
	setRememberOmemoUnlock,
} from "#/lib/settings/security-preferences";
import { useOmemo } from "#/providers/omemo-provider";

/**
 * Guided default-encryption switch. Turning it on before OMEMO is ready moves
 * the user to setup/unlock and only saves the default once OMEMO can encrypt.
 */
export function SettingsOmemoPreferences() {
	const { security } = useSettings();
	const omemo = useOmemo();
	const pendingDefault = useRef(false);
	const enabled = security.defaultEncryption === "omemo";
	const ready = omemo.status === "ready";
	const connectable = omemo.status !== "disabled";

	useEffect(() => {
		if (!pendingDefault.current || omemo.status !== "ready") return;
		pendingDefault.current = false;
		setDefaultEncryption("omemo");
		toast.success("New direct chats will start encrypted.", {
			id: "omemo-default",
		});
	}, [omemo.status]);

	function toggleDefault(next: boolean) {
		if (!connectable) return;
		if (!next) {
			pendingDefault.current = false;
			setDefaultEncryption("none");
			return;
		}
		if (ready) {
			setDefaultEncryption("omemo");
			return;
		}
		pendingDefault.current = true;
		toast("Set up or unlock OMEMO to turn this on.", {
			id: "omemo-default",
		});
		window.requestAnimationFrame(() => {
			document
				.getElementById("settings-omemo")
				?.scrollIntoView({ behavior: "smooth", block: "center" });
			document
				.querySelector<HTMLInputElement>(
					"#omemo-setup-passphrase, #omemo-unlock-passphrase",
				)
				?.focus();
		});
	}

	function toggleBlindTrust(next: boolean) {
		setBlindTrust(next);
		toast(
			next
				? "Blind trust on. New OMEMO devices are trusted automatically — verify fingerprints when you can."
				: "Blind trust off. New OMEMO devices need your approval.",
			{ id: "omemo-blind-trust" },
		);
	}

	const description = !connectable
		? "Connect to XMPP first."
		: !enabled
			? "Off. Turning this on will ask you to set up OMEMO."
			: ready
				? "On. New one-to-one chats start encrypted."
				: omemo.status === "locked"
					? "On. Unlock OMEMO to send encrypted messages."
					: "On. Finish setting up OMEMO to send encrypted messages.";

	return (
		<div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
			<SettingRow
				title="Encrypt new direct chats by default"
				description={description}
				control={
					<Switch
						aria-label="Encrypt new direct chats by default"
						checked={enabled}
						disabled={!connectable}
						onCheckedChange={toggleDefault}
					/>
				}
			/>
			<SettingRow
				title="Blind trust new devices"
				description="Automatically trust new OMEMO devices until you verify them. Faster, but a compromised device list could receive your messages."
				control={
					<Switch
						aria-label="Blind trust new OMEMO devices"
						checked={security.blindTrust}
						onCheckedChange={toggleBlindTrust}
					/>
				}
			/>
			<SettingRow
				title="Remember unlock on this device"
				description="Keeps OMEMO unlocked for up to 24 hours on this device. Without it, OMEMO locks after 10 minutes of inactivity. The key is non-exportable and cleared by Lock or logout."
				control={
					<Switch
						aria-label="Remember OMEMO unlock on this device"
						checked={security.rememberOmemoUnlock}
						onCheckedChange={setRememberOmemoUnlock}
					/>
				}
			/>
		</div>
	);
}
