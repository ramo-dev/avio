import {
	RiArrowUpSLine,
	RiCloseLine,
	RiMicLine,
	RiMicOffLine,
} from "@remixicon/react";
import { useEffect, useState } from "react";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import { Button } from "#/components/ui/button";
import { useCallDuration } from "#/hooks/use-call-duration";
import { usePresence } from "#/hooks/use-presence";
import { useXmppState } from "#/hooks/xmpp/use-xmpp";
import { formatDuration } from "#/lib/format/time";
import { cn } from "#/lib/utils";
import { useCall } from "#/providers/call-provider";
import type { CallSession } from "#/types/call";

export function CallMiniBar() {
	const { call, endCall, expand, toggleMute } = useCall();
	const state = useXmppState();
	const duration = useCallDuration(call?.startedAt ?? null);
	const [lastCall, setLastCall] = useState<CallSession | null>(null);
	useEffect(() => {
		if (call) setLastCall(call);
	}, [call]);
	const displayCall = call ?? lastCall;
	const open = Boolean(call?.minimized);
	const { mounted, visible } = usePresence(open, 200);

	if (!mounted || !displayCall) return null;

	const selfJid = state.account?.bareJid;
	const participantCount =
		1 +
		displayCall.participants.filter((person) => person.jid !== selfJid).length;
	const status =
		displayCall.status === "active"
			? formatDuration(duration)
			: displayCall.status === "incoming"
				? "Incoming call"
				: displayCall.status === "connecting"
					? "Connecting…"
					: "Ringing…";

	return (
		<div
			className={cn(
				"fixed right-4 bottom-24 z-50 flex w-72 items-center gap-2 rounded-2xl border border-border bg-card p-2.5 text-card-foreground shadow-lg transition-[opacity,transform] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none",
				visible
					? "translate-y-0 opacity-100"
					: "pointer-events-none translate-y-2 opacity-0",
			)}
		>
			<Button
				type="button"
				variant="ghost"
				className="h-auto min-w-0 flex-1 justify-start gap-2 px-1.5 py-1"
				aria-label="Expand call"
				onClick={expand}
			>
				<UserAvatar
					jid={displayCall.peerJid}
					name={displayCall.peerName}
					size="sm"
				/>
				<span className="min-w-0 text-left">
					<span className="block truncate text-xs font-medium">
						{displayCall.peerName}
					</span>
					<span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
						<span className="truncate">{status}</span>
						{displayCall.group && (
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
				aria-label={displayCall.muted ? "Unmute microphone" : "Mute microphone"}
				aria-pressed={displayCall.muted}
				onClick={toggleMute}
			>
				{displayCall.muted ? <RiMicOffLine /> : <RiMicLine />}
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
