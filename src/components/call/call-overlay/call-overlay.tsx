import {
	RiAlertLine,
	RiArrowDownSLine,
	RiChat3Line,
	RiCloseLine,
	RiMicLine,
	RiMicOffLine,
	RiSettings3Line,
	RiVideoLine,
	RiVideoOffLine,
} from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { CallChat } from "#/components/call/call-chat/call-chat";
import { CallControl } from "#/components/call/call-control/call-control";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import { Button } from "#/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { useCallDuration } from "#/hooks/use-call-duration";
import { formatDuration } from "#/lib/format/time";
import { useCall } from "#/providers/call-provider";

const STATUS_LABELS = {
	incoming: "Incoming call",
	ringing: "Ringing…",
	connecting: "Connecting…",
	active: "Connected",
} as const;

export function CallOverlay() {
	const {
		call,
		acceptCall,
		declineCall,
		endCall,
		localStream,
		mediaError,
		minimize,
		toggleCamera,
		toggleMute,
	} = useCall();
	const duration = useCallDuration(call?.startedAt ?? null);
	const [chatOpen, setChatOpen] = useState(false);
	const [settingsOpen, setSettingsOpen] = useState(false);
	const videoRef = useRef<HTMLVideoElement>(null);

	useEffect(() => {
		if (videoRef.current && localStream) {
			videoRef.current.srcObject = localStream;
		}
	}, [localStream]);

	useEffect(() => {
		if (!call) return;
		function onKeyDown(event: KeyboardEvent) {
			if (event.key !== "Escape") return;
			if (call?.status === "incoming") declineCall();
			else endCall();
		}
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [call, declineCall, endCall]);

	if (!call || call.minimized) return null;

	const incoming = call.status === "incoming";
	const statusText =
		call.status === "active"
			? formatDuration(duration)
			: STATUS_LABELS[call.status];

	return (
		<div className="fixed inset-0 z-50 flex overflow-hidden bg-neutral-950 text-neutral-50">
			<main className="relative min-w-0 flex-1 bg-[radial-gradient(ellipse_60%_50%_at_50%_45%,rgba(40,56,78,0.55)_0%,rgba(20,28,40,0.35)_45%,transparent_100%)]">
				<header className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-4 md:p-6">
					<div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 shadow-lg shadow-black/30 backdrop-blur-xl">
						<p className="truncate text-base font-semibold tracking-tight">
							{incoming ? "Incoming" : call.peerName}
						</p>
						<p className="mt-0.5 text-sm text-white/60 tabular-nums">
							{statusText}
						</p>
					</div>
					<div className="flex items-center gap-2">
						{mediaError && (
							<Tooltip>
								<TooltipTrigger
									render={
										<output className="flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300 backdrop-blur-xl">
											<RiAlertLine className="size-3.5" />
											Media unavailable
										</output>
									}
								/>
								<TooltipContent>{mediaError}</TooltipContent>
							</Tooltip>
						)}
						<p className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/40 backdrop-blur-xl lg:block">
							Layout preview — signaling is not connected yet.
						</p>
					</div>
				</header>

				<section className="flex h-full flex-col items-center justify-center px-6 text-center">
					<UserAvatar
						jid={call.peerJid}
						name={call.peerName}
						size="lg"
						className="size-36! border-0 bg-white/[0.07] text-base text-white/55"
					/>
					<h1 className="mt-9 text-3xl font-semibold tracking-tight">
						{call.peerName}
					</h1>
					<p className="mt-1.5 text-lg text-white/55">
						{call.kind === "video" ? "Video call" : "Audio call"}
					</p>
				</section>

				{call.kind === "video" && !incoming && (
					<div className="absolute top-24 left-4 z-10 h-32 w-24 overflow-hidden rounded-xl border border-white/10 bg-neutral-900/80 shadow-lg shadow-black/40 backdrop-blur-xl md:top-28 md:left-6 md:h-40 md:w-28">
						{call.cameraOn && localStream ? (
							<video
								ref={videoRef}
								muted
								autoPlay
								playsInline
								className="size-full scale-x-[-1] object-cover"
							/>
						) : (
							<div className="flex size-full flex-col items-center justify-center gap-2 text-[11px] text-white/40">
								<RiVideoOffLine className="size-5" />
								Camera off
							</div>
						)}
						<span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/45 px-1.5 py-0.5 text-[10px] text-white/70 backdrop-blur">
							You
						</span>
					</div>
				)}

				<footer className="absolute inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-6 md:pb-7">
					{incoming ? (
						<div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] p-1.5 shadow-lg shadow-black/30 backdrop-blur-xl">
							<Button
								type="button"
								size="lg"
								className="min-w-36 rounded-full bg-red-600 text-white hover:bg-red-500"
								onClick={declineCall}
							>
								Decline
							</Button>
							<Button
								type="button"
								size="lg"
								className="min-w-36 rounded-full bg-emerald-500 text-neutral-950 hover:bg-emerald-400"
								onClick={acceptCall}
							>
								Accept
							</Button>
						</div>
					) : (
						<div className="flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-white/10 bg-white/[0.04] p-1.5 shadow-lg shadow-black/30 backdrop-blur-xl">
							<CallControl
								label={call.muted ? "Unmute microphone" : "Mute microphone"}
								active={call.muted}
								onClick={toggleMute}
							>
								{call.muted ? <RiMicOffLine /> : <RiMicLine />}
							</CallControl>
							<CallControl
								label={
									call.cameraOn
										? "Turn camera off"
										: call.kind === "video"
											? "Turn camera on"
											: "Switch to video"
								}
								active={call.cameraOn}
								onClick={toggleCamera}
							>
								{call.cameraOn ? <RiVideoLine /> : <RiVideoOffLine />}
							</CallControl>
							<CallControl
								label="Toggle chat"
								active={chatOpen}
								onClick={() => setChatOpen((open) => !open)}
							>
								<RiChat3Line />
							</CallControl>
							<CallControl
								label="Call settings"
								active={settingsOpen}
								onClick={() => setSettingsOpen((open) => !open)}
							>
								<RiSettings3Line />
							</CallControl>
							<span className="mx-0.5 h-6 w-px shrink-0 bg-white/10" />
							<Tooltip>
								<TooltipTrigger
									render={
										<Button
											type="button"
											variant="secondary"
											className="h-11 shrink-0 gap-1.5 rounded-full border-white/10 bg-white/[0.08] px-3 text-xs text-white hover:bg-white/15"
											aria-label="Minimize call"
											onClick={minimize}
										/>
									}
								>
									<RiArrowDownSLine className="size-4" />
									<span className="hidden md:inline">Minimize</span>
								</TooltipTrigger>
								<TooltipContent>Minimize call</TooltipContent>
							</Tooltip>
							<CallControl
								label="End call"
								onClick={endCall}
								className="bg-red-600 hover:bg-red-500"
							>
								<RiCloseLine />
							</CallControl>
						</div>
					)}
				</footer>

				{settingsOpen && !incoming && (
					<div className="absolute right-4 bottom-24 z-30 w-72 rounded-2xl border border-white/10 bg-neutral-900/80 p-4 shadow-xl shadow-black/40 backdrop-blur-xl">
						<div className="flex items-center justify-between">
							<p className="text-sm font-semibold">Call settings</p>
							<Button
								type="button"
								variant="ghost"
								size="icon-sm"
								className="text-white/60 hover:bg-white/10 hover:text-white"
								aria-label="Close call settings"
								onClick={() => setSettingsOpen(false)}
							>
								<RiCloseLine />
							</Button>
						</div>
						<div className="mt-3 space-y-2 text-xs text-white/60">
							<p>
								Camera:{" "}
								{localStream
									? "ready"
									: mediaError
										? "unavailable"
										: "starting…"}
							</p>
							<p>Microphone: {call.muted ? "muted" : "on"}</p>
							<p className="text-white/40">
								Signaling and remote media are not connected in this build.
							</p>
						</div>
					</div>
				)}
			</main>

			{chatOpen && (
				<CallChat
					peerJid={call.peerJid}
					peerName={call.peerName}
					onClose={() => setChatOpen(false)}
				/>
			)}
		</div>
	);
}
