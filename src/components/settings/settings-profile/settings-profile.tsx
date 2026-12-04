import { RiImageAddLine, RiUserLine } from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import { SettingRow } from "#/components/settings/setting-row/setting-row";
import { SettingsSection } from "#/components/settings/settings-section/settings-section";
import { Button } from "#/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { useSettings } from "#/hooks/use-settings";
import { useXmppActions, useXmppState } from "#/hooks/xmpp/use-xmpp";
import { setCachedAvatar } from "#/lib/profile/avatar-cache";
import { fileToAvatarDataUrl } from "#/lib/profile/image";
import { setPresenceStatus } from "#/lib/settings/status-preferences";
import { EMPTY_PROFILE, type Profile } from "#/types/profile";

function browserTimezone(): string {
	try {
		return Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
	} catch {
		return "";
	}
}

export function SettingsProfile() {
	const state = useXmppState();
	const actions = useXmppActions();
	const { presence } = useSettings();
	const jid = state.account?.bareJid ?? "";
	const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
	const [statusMessage, setStatusMessage] = useState(presence.status);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const fileInput = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (!jid) return;
		let active = true;
		setLoading(true);
		void actions
			.getProfile()
			.then((loaded) => {
				if (!active) return;
				setProfile({
					...loaded,
					timezone: loaded.timezone || browserTimezone(),
				});
				setCachedAvatar(jid, loaded.avatar);
			})
			.catch(() => {
				if (active) toast.error("Could not load your profile.");
			})
			.finally(() => {
				if (active) setLoading(false);
			});
		return () => {
			active = false;
		};
	}, [actions, jid]);

	function update(patch: Partial<Profile>) {
		setProfile((current) => ({ ...current, ...patch }));
	}

	async function pickAvatar(file: File | undefined) {
		if (!file) return;
		try {
			update({ avatar: await fileToAvatarDataUrl(file) });
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Invalid image.");
		}
	}

	async function save() {
		setSaving(true);
		try {
			await actions.saveProfile(profile);
			setCachedAvatar(jid, profile.avatar);
			setPresenceStatus(statusMessage);
			toast.success("Profile saved.", { id: "profile-save" });
		} catch {
			toast.error("Could not save your profile.", { id: "profile-save" });
		} finally {
			setSaving(false);
		}
	}

	const displayName = profile.fullName || profile.nickname || jid;

	return (
		<SettingsSection
			title="Profile"
			description="This is what contacts see in your vCard."
		>
			<div className="flex items-center gap-4">
				<UserAvatar
					jid={jid}
					name={displayName}
					src={profile.avatar}
					size="lg"
					className="size-16! border-0"
				/>
				<div className="flex flex-wrap gap-2">
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="gap-1.5"
						disabled={loading}
						onClick={() => fileInput.current?.click()}
					>
						<RiImageAddLine className="size-4" />
						Change photo
					</Button>
					{profile.avatar && (
						<Button
							type="button"
							variant="ghost"
							size="sm"
							disabled={loading}
							onClick={() => update({ avatar: null })}
						>
							Remove
						</Button>
					)}
					<input
						ref={fileInput}
						type="file"
						accept="image/*"
						className="hidden"
						onChange={(event) => {
							void pickAvatar(event.target.files?.[0]);
							event.target.value = "";
						}}
					/>
				</div>
			</div>

			<FieldGroup>
				<Field>
					<FieldLabel htmlFor="profile-name">Display name</FieldLabel>
					<Input
						id="profile-name"
						value={profile.fullName}
						placeholder={displayName}
						onChange={(event) => update({ fullName: event.target.value })}
					/>
				</Field>
				<div className="grid gap-4 sm:grid-cols-2">
					<Field>
						<FieldLabel htmlFor="profile-nickname">Nickname</FieldLabel>
						<Input
							id="profile-nickname"
							value={profile.nickname}
							onChange={(event) => update({ nickname: event.target.value })}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="profile-email">Email</FieldLabel>
						<Input
							id="profile-email"
							type="email"
							value={profile.email}
							onChange={(event) => update({ email: event.target.value })}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="profile-org">Organization</FieldLabel>
						<Input
							id="profile-org"
							value={profile.organization}
							onChange={(event) => update({ organization: event.target.value })}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="profile-role">Role</FieldLabel>
						<Input
							id="profile-role"
							value={profile.role}
							onChange={(event) => update({ role: event.target.value })}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="profile-timezone">Time zone</FieldLabel>
						<Input
							id="profile-timezone"
							value={profile.timezone}
							placeholder={browserTimezone()}
							onChange={(event) => update({ timezone: event.target.value })}
						/>
					</Field>
					<Field>
						<FieldLabel htmlFor="profile-status">Status message</FieldLabel>
						<Input
							id="profile-status"
							value={statusMessage}
							placeholder="What are you up to?"
							onChange={(event) => setStatusMessage(event.target.value)}
						/>
					</Field>
				</div>
			</FieldGroup>

			<SettingRow
				title="Account address"
				description="Your full XMPP address is managed by your server."
				control={
					<span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
						<RiUserLine className="size-3.5" />
						{jid}
					</span>
				}
			/>

			<div className="flex justify-end">
				<Button
					type="button"
					onClick={() => void save()}
					disabled={loading || saving || !jid}
				>
					{saving ? "Saving…" : "Save profile"}
				</Button>
			</div>
		</SettingsSection>
	);
}
