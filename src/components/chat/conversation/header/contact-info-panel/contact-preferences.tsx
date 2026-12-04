import { SettingRow } from "#/components/settings/setting-row/setting-row";
import { Switch } from "#/components/ui/switch";
import { useChatPreferences } from "#/hooks/use-chat-preferences";
import { useXmppState } from "#/hooks/xmpp/use-xmpp";

export function ContactPreferences({ jid }: { jid: string }) {
	const state = useXmppState();
	const accountJid = state.account?.bareJid ?? null;
	const { getPreference, updatePreference } = useChatPreferences(accountJid);
	const preference = getPreference(jid);

	return (
		<section className="overflow-hidden rounded-xl border border-border bg-card">
			<header className="border-b border-border px-4 py-3">
				<h4 className="text-sm font-medium">This chat</h4>
				<p className="text-xs leading-relaxed text-muted-foreground">
					These settings apply only to this conversation.
				</p>
			</header>
			<div className="divide-y divide-border">
				<div className="px-4 py-3">
					<SettingRow
						title="Mute notifications"
						description="No system notifications or sounds for this chat."
						control={
							<Switch
								aria-label="Mute notifications for this chat"
								checked={preference.muted}
								onCheckedChange={(muted) => updatePreference(jid, { muted })}
							/>
						}
					/>
				</div>
				<div className="px-4 py-3">
					<SettingRow
						title="Pin chat"
						description="Keep this conversation at the top of the list."
						control={
							<Switch
								aria-label="Pin this chat"
								checked={preference.pinned}
								onCheckedChange={(pinned) => updatePreference(jid, { pinned })}
							/>
						}
					/>
				</div>
				<div className="px-4 py-3">
					<SettingRow
						title="Favorite"
						description="Show this chat under the favorites filter."
						control={
							<Switch
								aria-label="Mark this chat as favorite"
								checked={preference.favorite}
								onCheckedChange={(favorite) =>
									updatePreference(jid, { favorite })
								}
							/>
						}
					/>
				</div>
				<div className="px-4 py-3">
					<SettingRow
						title="Archive"
						description="Move this chat out of the main list."
						control={
							<Switch
								aria-label="Archive this chat"
								checked={preference.archived}
								onCheckedChange={(archived) =>
									updatePreference(jid, { archived })
								}
							/>
						}
					/>
				</div>
			</div>
		</section>
	);
}
