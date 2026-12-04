import { SettingRow } from "#/components/settings/setting-row/setting-row";
import { SettingsSection } from "#/components/settings/settings-section/settings-section";
import { Switch } from "#/components/ui/switch";
import { useSettings } from "#/hooks/use-settings";
import {
	setCloseWithEscape,
	setEnterToSend,
	setReadReceipts,
	setTypingIndicators,
} from "#/lib/settings/chat-preferences";

export function SettingsChats() {
	const { chats } = useSettings();

	return (
		<div className="flex flex-col gap-8">
			<SettingsSection
				title="Chats"
				description="Control how composing and typing behave."
			>
				<SettingRow
					title="Enter to send"
					description="Press Enter to send. Shift+Enter starts a new line."
					control={
						<Switch
							aria-label="Enter to send"
							checked={chats.enterToSend}
							onCheckedChange={setEnterToSend}
						/>
					}
				/>
				<SettingRow
					title="Typing indicators"
					description="Let contacts see when you are typing."
					control={
						<Switch
							aria-label="Typing indicators"
							checked={chats.typingIndicators}
							onCheckedChange={setTypingIndicators}
						/>
					}
				/>
				<SettingRow
					title="Close chat with Escape"
					description="Press Escape to leave the open conversation. Shortcuts inside the composer keep working."
					control={
						<Switch
							aria-label="Close chat with Escape"
							checked={chats.closeWithEscape}
							onCheckedChange={setCloseWithEscape}
						/>
					}
				/>
			</SettingsSection>

			<SettingsSection
				title="Privacy"
				description="Choose what this account shares with contacts."
			>
				<SettingRow
					title="Read receipts"
					description="Send read receipts and show when contacts have read your messages."
					control={
						<Switch
							aria-label="Read receipts"
							checked={chats.readReceipts}
							onCheckedChange={setReadReceipts}
						/>
					}
				/>
			</SettingsSection>
		</div>
	);
}
