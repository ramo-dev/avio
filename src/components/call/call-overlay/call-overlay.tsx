import {
	RiCloseLine,
	RiMicLine,
	RiMicOffLine,
	RiVideoLine,
	RiVideoOffLine,
} from "@remixicon/react";
import { useEffect } from "react";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import { Button } from "#/components/ui/button";
import { useCall } from "#/providers/call-provider";

const STATUS_LABELS = {
	ringing: "Calling…",
	connecting: "Connecting…",
	active: "Connected",
	ended: "Call ended",
} as const;

export function CallOverlay() {
	const { call, endCall, toggleCamera, toggleMute } = useCall();

	useEffect(() => {
		if (!call) return;
		function onKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") endCall();
		}
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [call, endCall]);

	if (!call) return null;

	return (
		<div className="fixed inset-0 z-50 flex flex-col bg-neutral-950 text-neutral-50">
			<header className="flex shrink-0 items-center justify-between px-6 py-4">
				<div className="min-w-0">
					<h2 className="truncate text-sm font-semibold">{call.peerName}</h2>
					<p className="text-xs text-neutral-400">
						{STATUS_LABELS[call.status]}
					</p>
				</div>
				<p className="hidden text-xs text-neutral-500 sm:block">
					Layout preview — signaling is not connected yet.
				</p>
			</header>

			<div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
				<div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,#1f2937,#09090b_70%)]" />
				<div className="relative flex flex-col items-center gap-4 text-center">
					<UserAvatar
						jid={call.peerJid}
						name={call.peerName}
						size="lg"
						className="size-24! border-0 text-3xl"
					/>
					<div>
						<p className="text-xl font-semibold">{call.peerName}</p>
						<p className="text-sm text-neutral-400">
							{call.kind === "video" ? "Video call" : "Audio call"}
						</p>
					</div>
				</div>

				{call.kind === "video" && (
					<div className="absolute right-4 bottom-4 flex h-32 w-24 flex-col items-center justify-center gap-2 rounded-xl border border-white/10 bg-neutral-900/80 text-[11px] text-neutral-400 shadow-lg sm:h-40 sm:w-28">
						{call.cameraOn ? (
							<>
								<RiVideoLine className="size-5" />
								<span>Your camera</span>
							</>
						) : (
							<>
								<RiVideoOffLine className="size-5" />
								<span>Camera off</span>
							</>
						)}
					</div>
				)}
			</div>

			<footer className="flex shrink-0 items-center justify-center gap-3 px-6 py-6">
				<Button
					type="button"
					size="icon-lg"
					variant={call.muted ? "secondary" : "ghost"}
					className="size-12 rounded-full bg-white/10 text-white hover:bg-white/20"
					aria-label={call.muted ? "Unmute microphone" : "Mute microphone"}
					aria-pressed={call.muted}
					onClick={toggleMute}
				>
					{call.muted ? <RiMicOffLine /> : <RiMicLine />}
				</Button>
				<Button
					type="button"
					size="icon-lg"
					variant={call.cameraOn ? "secondary" : "ghost"}
					className="size-12 rounded-full bg-white/10 text-white hover:bg-white/20"
					aria-label={call.cameraOn ? "Turn camera off" : "Turn camera on"}
					aria-pressed={call.cameraOn}
					onClick={toggleCamera}
				>
					{call.cameraOn ? <RiVideoLine /> : <RiVideoOffLine />}
				</Button>
				<Button
					type="button"
					size="icon-lg"
					className="size-12 rounded-full bg-red-600 text-white hover:bg-red-500"
					aria-label="End call"
					onClick={endCall}
				>
					<RiCloseLine />
				</Button>
			</footer>
		</div>
	);
}
