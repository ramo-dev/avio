import { RiGroupLine, RiPhoneLine, RiVideoOnLine } from "@remixicon/react";
import { CallEventRow } from "#/components/chat/messages/call-event/call-event-row";
import { SettingRow } from "#/components/settings/setting-row/setting-row";
import { MediaCheck } from "#/components/settings/settings-calls/media-check";
import { SettingsSection } from "#/components/settings/settings-section/settings-section";
import { Button } from "#/components/ui/button";
import { Switch } from "#/components/ui/switch";
import { useSettings } from "#/hooks/use-settings";
import { useXmppState } from "#/hooks/xmpp/use-xmpp";
import { setCallUi } from "#/lib/settings/call-preferences";
import { displayJidName } from "#/lib/xmpp/jid";
import { useCall } from "#/providers/call-provider";
import { useSettings as useSettingsDialog } from "#/providers/settings-provider";
import type { CallEvent, CallParticipant } from "#/types/call";

const SAMPLE_PARTICIPANTS: CallParticipant[] = [
	{ jid: "amelia@example.org", name: "Amelia Chen", muted: true },
	{ jid: "marcus@example.org", name: "Marcus Webb" },
	{ jid: "sofia@example.org", name: "Sofia Rossi", cameraOn: true },
	{ jid: "noah@example.org", name: "Noah Kim", muted: true },
];

const CROWD_NAMES = [
	"Priya Patel",
	"Lucas Meyer",
	"Hana Sato",
	"Diego Alvarez",
	"Emma Larsen",
	"Omar Haddad",
	"Yuki Tanaka",
	"Chloe Dubois",
	"Ben Okafor",
	"Zoe Martin",
	"Ivan Petrov",
	"Leila Nasser",
	"Tom Reed",
	"Ana Costa",
	"Kofi Mensah",
	"Mia Jensen",
	"Raj Singh",
	"Elena Popov",
	"Jack Ryan",
];

const SAMPLE_CROWD: CallParticipant[] = CROWD_NAMES.map((name, index) => ({
	jid: `guest-${index + 1}@example.org`,
	name,
	muted: index % 4 === 0,
	cameraOn: index % 3 === 0,
}));

const SAMPLE_EVENTS: CallEvent[] = [
	{ direction: "incoming", status: "active" },
	{ direction: "incoming", status: "missed" },
	{ direction: "outgoing", status: "failed" },
	{ direction: "incoming", status: "ended", durationSeconds: 512 },
];

export function SettingsCalls() {
	const { calls } = useSettings();
	const state = useXmppState();
	const { previewIncoming, previewOutgoing, startGroupCall } = useCall();
	const { setOpen: closeSettings } = useSettingsDialog();
	const selfJid = state.account?.bareJid;
	const peer =
		[
			...Object.values(state.contacts),
			...Object.values(state.conversations),
		].find((candidate) => candidate.jid !== selfJid) ?? null;
	const peerJid = peer?.jid ?? "preview@example.org";
	const peerName = peer
		? displayJidName(peer.jid, "name" in peer ? peer.name : undefined)
		: "Ronald Richards";

	return (
		<div className="flex flex-col gap-8">
			<SettingsSection
				title="Calls"
				description="Direct calls negotiate over Jingle. Group calls still use the layout preview. Media needs STUN/TURN on restrictive networks."
			>
				<SettingRow
					title="Show call layout (experimental)"
					description="Adds call buttons to direct chats. Audio and video use Jingle; group calls open the layout preview."
					control={
						<Switch
							aria-label="Show call layout"
							checked={calls.ui}
							onCheckedChange={setCallUi}
						/>
					}
				/>
				{calls.ui && <MediaCheck />}
				{calls.ui && (
					<div className="flex flex-wrap gap-2">
						<Button
							type="button"
							size="sm"
							variant="outline"
							className="gap-1.5"
							onClick={() => {
								closeSettings(false);
								previewIncoming(peerJid, peerName, "video");
							}}
						>
							<RiVideoOnLine className="size-4" />
							Preview incoming video call
						</Button>
						<Button
							type="button"
							size="sm"
							variant="outline"
							className="gap-1.5"
							onClick={() => {
								closeSettings(false);
								previewOutgoing(peerJid, peerName, "audio");
							}}
						>
							<RiPhoneLine className="size-4" />
							Preview outgoing audio call
						</Button>
						<Button
							type="button"
							size="sm"
							variant="outline"
							className="gap-1.5"
							onClick={() => {
								closeSettings(false);
								startGroupCall(
									"standup@conference.example.org",
									"Design standup",
									"video",
									SAMPLE_PARTICIPANTS,
								);
							}}
						>
							<RiVideoOnLine className="size-4" />
							Preview group video call
						</Button>
						<Button
							type="button"
							size="sm"
							variant="outline"
							className="gap-1.5"
							onClick={() => {
								closeSettings(false);
								startGroupCall(
									"standup@conference.example.org",
									"Design standup",
									"video",
									SAMPLE_CROWD,
								);
							}}
						>
							<RiGroupLine className="size-4" />
							Preview crowded group (20)
						</Button>
					</div>
				)}
			</SettingsSection>

			<SettingsSection
				title="Call states"
				description="How finished calls appear in the conversation timeline."
			>
				<div className="flex flex-col gap-1 rounded-xl border border-border bg-muted/30 p-2">
					{SAMPLE_EVENTS.map((event, index) => (
						<CallEventRow
							key={`${event.direction}-${event.status}`}
							event={event}
							timestamp={Date.now() - index * 60_000}
						/>
					))}
				</div>
			</SettingsSection>
		</div>
	);
}
