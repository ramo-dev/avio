import {
	RiAlertLine,
	RiArrowDownSLine,
	RiChat3Line,
	RiCloseLine,
	RiMicLine,
	RiMicOffLine,
	RiSettings3Line,
	RiVideoOffLine,
	RiVideoOnLine,
} from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { CallChat } from "#/components/call/call-chat/call-chat";
import { CallControl } from "#/components/call/call-control/call-control";
import { CallParticipantsBadge } from "#/components/call/call-participants-badge/call-participants-badge";
import { CallStage } from "#/components/call/call-stage/call-stage";
import { CallWorkspace } from "#/components/call/call-workspace/call-workspace";
import { Button } from "#/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { useCallDuration } from "#/hooks/use-call-duration";
import { usePresence } from "#/hooks/use-presence";
import { useXmppState } from "#/hooks/xmpp/use-xmpp";
import { formatDuration } from "#/lib/format/time";
import { cn } from "#/lib/utils";
import { useCall } from "#/providers/call-provider";
import type { CallSession } from "#/types/call";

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
	const state = useXmppState();
	const [chatOpen, setChatOpen] = useState(false);
	const [settingsOpen, setSettingsOpen] = useState(false);
	const [participantsOpen, setParticipantsOpen] = useState(false);
	const [lastCall, setLastCall] = useState<CallSession | null>(null);
	useEffect(() => {
		if (call) setLastCall(call);
	}, [call]);
	const displayCall = call ?? lastCall;
	const open = Boolean(call && !call.minimized);
	const { mounted, visible } = usePresence(open, 240);
	const callIdRef = useRef<string | null>(null);

	useEffect(() => {
		const id = call?.id ?? null;
		if (id === callIdRef.current) return;
		callIdRef.current = id;
		setParticipantsOpen(false);
	}, [call?.id]);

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

	if (!mounted || !displayCall) return null;

	const session = displayCall;
	const incoming = session.status === "incoming";
	const statusText =
		session.status === "active"
			? formatDuration(duration)
			: session.status === "incoming"
				? `Incoming ${session.kind} call`
				: STATUS_LABELS[session.status];
	const selfJid = state.account?.bareJid;
	const participantCount =
		1 + session.participants.filter((person) => person.jid !== selfJid).length;

	return (
		<div
			className={cn(
				"dark fixed inset-0 z-50 flex overflow-hidden bg-neutral-950 text-neutral-50 transition-[opacity,transform] duration-[240ms] ease-[var(--ease-out)] motion-reduce:transition-none",
				visible
					? "scale-100 translate-y-0 opacity-100"
					: "pointer-events-none scale-[0.97] translate-y-2 opacity-0",
			)}
		>
			<CallWorkspace
				chatOpen={chatOpen}
				onChatOpenChange={setChatOpen}
				stage={
					<main className="relative h-full min-h-0 min-w-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_45%,rgba(40,56,78,0.55)_0%,rgba(20,28,40,0.35)_45%,transparent_100%)]">
						<header className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-4 md:p-6">
							<div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 shadow-lg shadow-black/30 backdrop-blur-xl">
								<div className="flex min-w-0 items-center gap-2">
									<p className="truncate text-base font-semibold tracking-tight">
										{session.peerName}
									</p>
									{session.group && !incoming && (
										<CallParticipantsBadge
											count={participantCount}
											onClick={() => {
												setSettingsOpen(false);
												setParticipantsOpen((open) => !open);
											}}
										/>
									)}
								</div>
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
								{session.preview && (
									<p className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/40 backdrop-blur-xl lg:block">
										Layout preview — signaling is not connected yet.
									</p>
								)}
							</div>
						</header>

						<CallStage
							call={session}
							localStream={localStream}
							participantsOpen={participantsOpen}
							onParticipantsOpenChange={setParticipantsOpen}
						/>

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
										label={
											session.muted ? "Unmute microphone" : "Mute microphone"
										}
										active={session.muted}
										onClick={toggleMute}
									>
										{session.muted ? <RiMicOffLine /> : <RiMicLine />}
									</CallControl>
									{(session.preview || session.kind === "video") && (
										<CallControl
											label={
												session.cameraOn ? "Turn camera off" : "Turn camera on"
											}
											active={session.cameraOn}
											onClick={toggleCamera}
										>
											{session.cameraOn ? (
												<RiVideoOnLine />
											) : (
												<RiVideoOffLine />
											)}
										</CallControl>
									)}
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
									<p>Microphone: {session.muted ? "muted" : "on"}</p>
									<p className="text-white/40">
										{session.preview
											? "Signaling and remote media are not connected in this build."
											: "Peer-to-peer Jingle session with DTLS-SRTP media."}
									</p>
								</div>
							</div>
						)}
					</main>
				}
				chat={
					<CallChat
						peerJid={session.peerJid}
						peerName={session.peerName}
						open={chatOpen}
						onClose={() => setChatOpen(false)}
					/>
				}
			/>
		</div>
	);
}
