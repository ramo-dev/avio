import {
	RiArrowUpSLine,
	RiCloseLine,
	RiMicLine,
	RiMicOffLine,
} from "@remixicon/react";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import { Button } from "#/components/ui/button";
import { useCallDuration } from "#/hooks/use-call-duration";
import { useXmppState } from "#/hooks/xmpp/use-xmpp";
import { formatDuration } from "#/lib/format/time";
import { useCall } from "#/providers/call-provider";

export function CallMiniBar() {
	const { call, endCall, expand, toggleMute } = useCall();
	const state = useXmppState();
	const duration = useCallDuration(call?.startedAt ?? null);

	if (!call?.minimized) return null;

	const selfJid = state.account?.bareJid;
	const participantCount =
		1 + call.participants.filter((person) => person.jid !== selfJid).length;

	const status =
		call.status === "active"
			? formatDuration(duration)
			: call.status === "incoming"
				? "Incoming call"
				: call.status === "connecting"
					? "Connecting…"
					: "Ringing…";

	return (
		<div className="fixed right-4 bottom-24 z-50 flex w-72 items-center gap-2 rounded-2xl border border-border bg-card p-2.5 text-card-foreground shadow-lg">
			<Button
				type="button"
				variant="ghost"
				className="h-auto min-w-0 flex-1 justify-start gap-2 px-1.5 py-1"
				aria-label="Expand call"
				onClick={expand}
			>
				<UserAvatar jid={call.peerJid} name={call.peerName} size="sm" />
				<span className="min-w-0 text-left">
					<span className="block truncate text-xs font-medium">
						{call.peerName}
					</span>
					<span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
						<span className="truncate">{status}</span>
						{call.group && (
							<span className="shrink-0 rounded-full bg-muted px-1.5 py-px text-[10px] tabular-nums">
								{participantCount}
							</span>
						)}
					</span>
				</span>
				<RiArrowUpSLine className="ml-auto size-4 shrink-0 text-muted-foreground" />
			</Button>
			<Button
				type="button"
				variant="ghost"
				size="icon-sm"
				aria-label={call.muted ? "Unmute microphone" : "Mute microphone"}
				aria-pressed={call.muted}
				onClick={toggleMute}
			>
				{call.muted ? <RiMicOffLine /> : <RiMicLine />}
			</Button>
			<Button
				type="button"
				size="icon-sm"
				className="bg-red-600 text-white hover:bg-red-500"
				aria-label="End call"
				onClick={endCall}
			>
				<RiCloseLine />
			</Button>
		</div>
	);
}
