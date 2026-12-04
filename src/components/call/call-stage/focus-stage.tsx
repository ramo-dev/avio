import { ParticipantTile } from "#/components/call/call-stage/participant-tile";
import { cn } from "#/lib/utils";
import type { CallParticipant } from "#/types/call";

const HIDE_SCROLLBAR = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

export function FocusStage({
	tiles,
	focused,
	selfJid,
	localStream,
	landscape,
	onFocus,
}: {
	tiles: CallParticipant[];
	focused: CallParticipant;
	selfJid: string;
	localStream: MediaStream | null;
	landscape: boolean;
	onFocus: (jid: string | null) => void;
}) {
	const others = tiles.filter((participant) => participant.jid !== focused.jid);

	const streamFor = (participant: CallParticipant) =>
		participant.jid === selfJid ? localStream : (participant.stream ?? null);

	return (
		<div
			className={cn(
				"flex h-full w-full gap-3",
				landscape ? "flex-row" : "flex-col",
			)}
		>
			<div className="relative min-h-0 min-w-0 flex-1">
				<ParticipantTile
					participant={focused}
					stream={streamFor(focused)}
					mirrored={focused.jid === selfJid}
					fill
					focused
					objectFit="contain"
					onClick={() => onFocus(null)}
				/>
			</div>

			{others.length > 0 && (
				<div
					className={cn(
						"flex shrink-0 gap-3 overscroll-contain",
						HIDE_SCROLLBAR,
						landscape
							? "w-40 flex-col overflow-y-auto"
							: "h-24 overflow-x-auto",
					)}
				>
					{others.map((participant) => (
						<ParticipantTile
							key={participant.jid}
							participant={participant}
							stream={streamFor(participant)}
							mirrored={participant.jid === selfJid}
							onClick={() => onFocus(participant.jid)}
							className={cn("shrink-0", landscape ? "w-full" : "h-full")}
						/>
					))}
				</div>
			)}
		</div>
	);
}
