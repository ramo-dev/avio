import { SettingRow } from "#/components/settings/setting-row/setting-row";
import { SettingsSection } from "#/components/settings/settings-section/settings-section";
import { Switch } from "#/components/ui/switch";
import { useSettings } from "#/hooks/use-settings";
import { setCallUi } from "#/lib/settings/call-preferences";

export function SettingsCalls() {
	const { calls } = useSettings();

	return (
		<SettingsSection
			title="Calls"
			description="Audio and video calls are not connected yet. This toggle only exposes the call layout."
		>
			<SettingRow
				title="Show call layout (experimental)"
				description="Adds call buttons to direct chats and opens the call screen. Media, signaling, and permissions are not implemented."
				control={
					<Switch
						aria-label="Show call layout"
						checked={calls.ui}
						onCheckedChange={setCallUi}
					/>
				}
			/>
		</SettingsSection>
	);
}
