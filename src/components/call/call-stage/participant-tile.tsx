import { RiMicOffLine, RiPushpin2Line, RiVideoOffLine } from "@remixicon/react";
import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import { useSpeaking } from "#/hooks/use-speaking";
import { cn } from "#/lib/utils";
import type { CallParticipant } from "#/types/call";

function ParticipantStatusIcons({
	participant,
	compact = false,
}: {
	participant: CallParticipant;
	compact?: boolean;
}) {
	const badge = compact
		? "size-5 bg-white/10"
		: "size-6 bg-black/50 backdrop-blur";
	return (
		<span className="flex shrink-0 items-center gap-1">
			{participant.muted && (
				<span
					className={`grid place-items-center rounded-full text-white/70 ${badge}`}
					title="Microphone off"
				>
					<RiMicOffLine className="size-3" />
				</span>
			)}
			{participant.cameraOn === false && (
				<span
					className={`grid place-items-center rounded-full text-white/55 ${badge}`}
					title="Camera off"
				>
					<RiVideoOffLine className="size-3" />
				</span>
			)}
		</span>
	);
}

export function ParticipantTile({
	participant,
	stream,
	mirrored = false,
	fill = false,
	focused = false,
	onClick,
	objectFit = "cover",
	tier = "md",
	className,
	style,
}: {
	participant: CallParticipant;
	stream: MediaStream | null;
	mirrored?: boolean;
	fill?: boolean;
	focused?: boolean;
	onClick?: () => void;
	objectFit?: "cover" | "contain";
	tier?: "sm" | "md" | "lg";
	className?: string;
	style?: CSSProperties;
}) {
	const videoRef = useRef<HTMLVideoElement>(null);
	const audioRef = useRef<HTMLAudioElement>(null);
	const hasVideo = (stream?.getVideoTracks().length ?? 0) > 0;
	const hasAudio = (stream?.getAudioTracks().length ?? 0) > 0;
	const showVideo = participant.cameraOn !== false && hasVideo;
	const playRemoteAudio = !mirrored && hasAudio && !showVideo;
	const detectedSpeaking = useSpeaking(stream, {
		muted: participant.muted,
		enabled: participant.speaking === undefined,
	});
	const speaking =
		!participant.muted && (participant.speaking ?? detectedSpeaking);

	useEffect(() => {
		const video = videoRef.current;
		if (video && stream && showVideo && video.srcObject !== stream) {
			video.srcObject = stream;
		}
		const audio = audioRef.current;
		if (audio && stream && playRemoteAudio && audio.srcObject !== stream) {
			audio.srcObject = stream;
		}
	}, [playRemoteAudio, stream, showVideo]);

	const classes = cn(
		"relative block overflow-hidden rounded-2xl border p-0 text-left backdrop-blur-xl transition-[border-color,box-shadow] duration-150",
		fill ? "size-full bg-neutral-950" : "aspect-video bg-neutral-900/60",
		speaking ? "border-blue-500/70 ring-1 ring-blue-500/50" : "border-white/10",
		onClick &&
			"cursor-pointer hover:border-white/25 focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none",
		className,
	);

	const content = (
		<>
			{showVideo ? (
				<video
					ref={videoRef}
					muted={mirrored}
					autoPlay
					playsInline
					className={cn(
						"size-full",
						objectFit === "contain" ? "object-contain" : "object-cover",
						mirrored && "scale-x-[-1]",
					)}
				>
					<track kind="captions" />
				</video>
			) : (
				<div className="flex size-full items-center justify-center">
					<UserAvatar
						jid={participant.jid}
						name={participant.name === "You" ? undefined : participant.name}
						size="lg"
						className={cn(
							"border-0 bg-white/[0.06] text-white/60",
							focused
								? "size-24! text-lg"
								: tier === "lg"
									? "size-24! text-lg"
									: tier === "md"
										? "size-16! text-sm"
										: "size-12!",
						)}
					/>
				</div>
			)}

			{playRemoteAudio && (
				<audio ref={audioRef} autoPlay className="hidden">
					<track kind="captions" />
				</audio>
			)}

			{focused && (
				<span
					className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-blue-600 text-white shadow-md shadow-black/30"
					title="Focused participant"
				>
					<RiPushpin2Line className="size-3.5" />
				</span>
			)}

			{focused ? (
				<div className="absolute inset-x-2 top-2 flex items-center justify-between gap-2">
					<span
						className="flex max-w-[72%] min-w-0 items-center gap-1.5 rounded-full bg-black/55 py-1 pr-1 pl-3 text-sm font-semibold text-white/90 backdrop-blur"
						title={participant.name}
					>
						<span className="truncate">{participant.name}</span>
						<ParticipantStatusIcons participant={participant} compact />
					</span>
				</div>
			) : (
				<div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2">
					<span className="max-w-[75%] truncate rounded-full bg-black/50 px-2 py-0.5 text-[11px] font-medium text-white/85 backdrop-blur">
						{participant.name}
					</span>
					<ParticipantStatusIcons participant={participant} />
				</div>
			)}
		</>
	);

	if (onClick) {
		return (
			<button
				type="button"
				style={style}
				title={focused ? "Click to unpin" : "Click to focus"}
				onClick={onClick}
				className={classes}
			>
				{content}
			</button>
		);
	}

	return (
		<div style={style} className={classes}>
			{content}
		</div>
	);
}
