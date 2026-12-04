import { RiMicOffLine, RiVideoOffLine } from "@remixicon/react";
import { useEffect, useRef } from "react";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import { cn } from "#/lib/utils";
import type { CallParticipant } from "#/types/call";

export function ParticipantTile({
	participant,
	stream,
	mirrored = false,
	className,
	style,
}: {
	participant: CallParticipant;
	stream: MediaStream | null;
	mirrored?: boolean;
	className?: string;
	style?: React.CSSProperties;
}) {
	const videoRef = useRef<HTMLVideoElement>(null);
	const showVideo = participant.cameraOn !== false && Boolean(stream);

	useEffect(() => {
		const video = videoRef.current;
		if (!video || !stream || !showVideo) return;
		if (video.srcObject !== stream) video.srcObject = stream;
	}, [stream, showVideo]);

	return (
		<div
			style={style}
			className={cn(
				"relative aspect-video overflow-hidden rounded-2xl border bg-neutral-900/60 backdrop-blur-xl transition-[border-color,box-shadow] duration-200",
				participant.speaking
					? "border-emerald-400/70 shadow-[0_0_0_2px_rgba(52,211,153,0.35)]"
					: "border-white/10",
				className,
			)}
		>
			{showVideo ? (
				<video
					ref={videoRef}
					muted={mirrored}
					autoPlay
					playsInline
					className={cn("size-full object-cover", mirrored && "scale-x-[-1]")}
				/>
			) : (
				<div className="flex size-full items-center justify-center">
					<UserAvatar
						jid={participant.jid}
						name={participant.name === "You" ? undefined : participant.name}
						size="lg"
						className="size-14! border-0 bg-white/[0.06] text-white/60"
					/>
				</div>
			)}
			<div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2">
				<span className="max-w-[75%] truncate rounded-full bg-black/50 px-2 py-0.5 text-[11px] font-medium text-white/85 backdrop-blur">
					{participant.name}
				</span>
				<span className="flex shrink-0 items-center gap-1">
					{participant.muted && (
						<span
							className="grid size-6 place-items-center rounded-full bg-black/50 text-white/75 backdrop-blur"
							title="Microphone off"
						>
							<RiMicOffLine className="size-3" />
						</span>
					)}
					{participant.cameraOn === false && (
						<span
							className="grid size-6 place-items-center rounded-full bg-black/50 text-white/55 backdrop-blur"
							title="Camera off"
						>
							<RiVideoOffLine className="size-3" />
						</span>
					)}
				</span>
			</div>
		</div>
	);
}
