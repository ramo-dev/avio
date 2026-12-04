import { useEffect, useRef } from "react";
import { ParticipantTile } from "#/components/call/call-stage/participant-tile";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import type { CallParticipant, CallSession } from "#/types/call";

export function SoloVideoStage({
	call,
	localStream,
}: {
	call: CallSession;
	localStream: MediaStream | null;
}) {
	const videoRef = useRef<HTMLVideoElement>(null);
	const remote = call.participants.find(
		(participant) => participant.jid === call.peerJid,
	);
	const remoteStream = remote?.stream ?? null;
	const remoteVideoOn = remote ? remote.cameraOn !== false : false;
	const showRemoteVideo = remoteVideoOn && Boolean(remoteStream);

	useEffect(() => {
		const video = videoRef.current;
		if (!video || !remoteStream || !showRemoteVideo) return;
		if (video.srcObject !== remoteStream) video.srcObject = remoteStream;
	}, [remoteStream, showRemoteVideo]);

	const self: CallParticipant = {
		jid: "self",
		name: "You",
		cameraOn: call.cameraOn,
		muted: call.muted,
	};

	return (
		<section className="flex h-full items-center justify-center px-4 pt-24 pb-28">
			<div className="relative flex aspect-video max-h-full w-full max-w-5xl items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/50">
				{showRemoteVideo ? (
					<video
						ref={videoRef}
						muted
						autoPlay
						playsInline
						className="size-full object-cover"
					>
						<track kind="captions" />
					</video>
				) : (
					<div className="flex flex-col items-center gap-4 px-6 text-center">
						<UserAvatar
							jid={call.peerJid}
							name={call.peerName}
							size="lg"
							className="size-28! border-0 bg-white/[0.06] text-white/55"
						/>
						<div>
							<h1 className="text-2xl font-semibold tracking-tight">
								{call.peerName}
							</h1>
							<p className="text-sm text-white/45">
								{call.status === "active"
									? "Waiting for their video…"
									: "Video call"}
							</p>
						</div>
					</div>
				)}

				{(localStream || call.cameraOn) && (
					<div className="absolute top-3 right-3 w-24 overflow-hidden rounded-xl border border-white/10 bg-neutral-950/80 shadow-lg shadow-black/40 backdrop-blur-xl sm:top-auto sm:right-3 sm:bottom-3 sm:w-44">
						<ParticipantTile participant={self} stream={localStream} mirrored />
					</div>
				)}
			</div>
		</section>
	);
}
