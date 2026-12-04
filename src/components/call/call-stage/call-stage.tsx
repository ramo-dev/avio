import { RiMicOffLine, RiVideoOffLine } from "@remixicon/react";
import { useEffect, useRef } from "react";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import { useXmppState } from "#/hooks/xmpp/use-xmpp";
import { cn } from "#/lib/utils";
import type { CallParticipant, CallSession } from "#/types/call";

function ParticipantTile({
	participant,
	stream,
	self,
}: {
	participant: CallParticipant;
	stream: MediaStream | null;
	self: boolean;
}) {
	const videoRef = useRef<HTMLVideoElement>(null);
	const showVideo = self && participant.cameraOn && stream;

	useEffect(() => {
		if (videoRef.current && stream && showVideo) {
			videoRef.current.srcObject = stream;
		}
	}, [showVideo, stream]);

	return (
		<div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl">
			{showVideo ? (
				<video
					ref={videoRef}
					muted
					autoPlay
					playsInline
					className="size-full scale-x-[-1] object-cover"
				/>
			) : (
				<div className="flex size-full items-center justify-center">
					<UserAvatar
						jid={participant.jid}
						name={participant.name}
						size="lg"
						className="size-14! border-0 bg-white/[0.06] text-white/60"
					/>
				</div>
			)}
			<div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2">
				<span className="max-w-[75%] truncate rounded-full bg-black/45 px-2 py-0.5 text-[11px] text-white/80 backdrop-blur">
					{self ? `${participant.name} (you)` : participant.name}
				</span>
				<span className="flex items-center gap-1">
					{participant.muted && (
						<span className="grid size-6 place-items-center rounded-full bg-black/45 text-white/70 backdrop-blur">
							<RiMicOffLine className="size-3" />
						</span>
					)}
					{!participant.cameraOn && (
						<span className="grid size-6 place-items-center rounded-full bg-black/45 text-white/50 backdrop-blur">
							<RiVideoOffLine className="size-3" />
						</span>
					)}
				</span>
			</div>
		</div>
	);
}

export function CallStage({
	call,
	localStream,
}: {
	call: CallSession;
	localStream: MediaStream | null;
}) {
	const state = useXmppState();
	const selfJid = state.account?.bareJid ?? "you@local";
	const self: CallParticipant = {
		jid: selfJid,
		name: "You",
		cameraOn: call.cameraOn,
		muted: call.muted,
	};
	const others = call.participants.filter(
		(participant) => participant.jid !== selfJid,
	);

	if (!call.group) {
		return (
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
		);
	}

	const tiles = [self, ...others];

	return (
		<section className="flex h-full items-center justify-center px-4 pt-24 pb-28">
			<div
				className={cn(
					"grid w-full max-w-4xl gap-2 sm:gap-3",
					tiles.length <= 2
						? "grid-cols-1 sm:grid-cols-2"
						: "grid-cols-2 sm:grid-cols-3",
				)}
			>
				{tiles.map((participant) => (
					<ParticipantTile
						key={participant.jid}
						participant={participant}
						stream={localStream}
						self={participant.jid === selfJid}
					/>
				))}
			</div>
		</section>
	);
}
