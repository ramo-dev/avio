import { ParticipantTile } from "#/components/call/call-stage/participant-tile";
import { useElementSize } from "#/hooks/use-element-size";
import { useXmppState } from "#/hooks/xmpp/use-xmpp";
import { computeTileGrid } from "#/lib/call/tile-grid";
import type { CallParticipant, CallSession } from "#/types/call";

const GAP = 12;

export function GroupStage({
	call,
	localStream,
}: {
	call: CallSession;
	localStream: MediaStream | null;
}) {
	const state = useXmppState();
	const selfJid = state.account?.bareJid ?? "you@local";
	const { ref, width, height } = useElementSize<HTMLDivElement>();

	const self: CallParticipant = {
		jid: selfJid,
		name: "You",
		cameraOn: call.cameraOn,
		muted: call.muted,
	};
	const others = call.participants.filter(
		(participant) => participant.jid !== selfJid,
	);
	const tiles = [self, ...others];
	const layout = computeTileGrid({
		count: tiles.length,
		width,
		height,
		gap: GAP,
	});
	const measured = layout.tileWidth > 0;
	const rows: CallParticipant[][] = [];
	if (measured) {
		for (let index = 0; index < tiles.length; index += layout.columns) {
			rows.push(tiles.slice(index, index + layout.columns));
		}
	}

	const tileNode = (participant: CallParticipant) => {
		const isSelf = participant.jid === selfJid;
		return (
			<ParticipantTile
				key={participant.jid}
				participant={participant}
				stream={isSelf ? localStream : (participant.stream ?? null)}
				mirrored={isSelf}
				className={measured ? undefined : "w-full"}
				style={
					measured
						? { width: layout.tileWidth, height: layout.tileHeight }
						: undefined
				}
			/>
		);
	};

	return (
		<section className="flex h-full items-center justify-center px-3 pt-24 pb-28 md:px-6">
			<div ref={ref} className="flex size-full items-center justify-center">
				{measured ? (
					<div
						className="flex flex-col items-center justify-center"
						style={{ gap: GAP }}
					>
						{rows.map((row) => (
							<div
								key={row[0]?.jid ?? "row"}
								className="flex justify-center"
								style={{ gap: GAP }}
							>
								{row.map(tileNode)}
							</div>
						))}
					</div>
				) : (
					<div className="grid w-full max-w-4xl grid-cols-1 gap-3 sm:grid-cols-2">
						{tiles.map(tileNode)}
					</div>
				)}
			</div>
		</section>
	);
}
