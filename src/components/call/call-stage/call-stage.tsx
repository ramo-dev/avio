import { useState } from "react";
import { CallParticipantsPanel } from "#/components/call/call-participants-panel/call-participants-panel";
import { CallWaiting } from "#/components/call/call-stage/call-waiting";
import { FocusStage } from "#/components/call/call-stage/focus-stage";
import { OverflowTile } from "#/components/call/call-stage/overflow-tile";
import { ParticipantTile } from "#/components/call/call-stage/participant-tile";
import { useElementSize } from "#/hooks/use-element-size";
import { useXmppState } from "#/hooks/xmpp/use-xmpp";
import {
	isSelfParticipant,
	participantStream,
} from "#/lib/call/participant-stream";
import { fitTileGrid } from "#/lib/call/tile-grid";
import type { CallParticipant, CallSession } from "#/types/call";

const GAP = 12;

type GridItem =
	| { kind: "participant"; participant: CallParticipant }
	| { kind: "overflow" };

export function CallStage({
	call,
	localStream,
	participantsOpen,
	onParticipantsOpenChange,
}: {
	call: CallSession;
	localStream: MediaStream | null;
	participantsOpen: boolean;
	onParticipantsOpenChange: (open: boolean) => void;
}) {
	const state = useXmppState();
	const selfJid = state.account?.bareJid ?? "you@local";
	const { ref, width, height } = useElementSize<HTMLDivElement>();
	const [focusedJid, setFocusedJid] = useState<string | null>(null);

	if (call.status !== "active") {
		return <CallWaiting call={call} />;
	}

	const self: CallParticipant = {
		jid: selfJid,
		name: "You",
		cameraOn: call.cameraOn,
		muted: call.muted,
	};
	const others = call.participants.filter(
		(participant) => !isSelfParticipant(participant, selfJid),
	);
	const tiles = [self, ...others];
	const fit = fitTileGrid({
		count: tiles.length,
		width,
		height,
		gap: GAP,
	});
	const measured = fit.layout.tileWidth > 0;
	const tileTier = !measured
		? "md"
		: fit.layout.tileWidth >= 420
			? "lg"
			: fit.layout.tileWidth >= 260
				? "md"
				: "sm";
	const focused = focusedJid
		? (tiles.find((participant) => participant.jid === focusedJid) ?? null)
		: null;
	const landscape = measured && width >= 640 && width >= height * 1.1;

	const items: GridItem[] = [
		...tiles
			.slice(0, fit.visibleCount)
			.map((participant) => ({ kind: "participant" as const, participant })),
		...(fit.overflowCount > 0 ? [{ kind: "overflow" as const }] : []),
	];
	const rows: GridItem[][] = [];
	if (measured) {
		for (let index = 0; index < items.length; index += fit.layout.columns) {
			rows.push(items.slice(index, index + fit.layout.columns));
		}
	}

	const tileNode = (participant: CallParticipant) => (
		<ParticipantTile
			key={participant.jid}
			participant={participant}
			stream={participantStream(participant, selfJid, localStream)}
			mirrored={isSelfParticipant(participant, selfJid)}
			tier={tileTier}
			onClick={() => setFocusedJid(participant.jid)}
			className={measured ? undefined : "w-full"}
			style={
				measured
					? {
							width: fit.layout.tileWidth,
							height: fit.layout.tileHeight,
						}
					: undefined
			}
		/>
	);

	const itemNode = (item: GridItem) =>
		item.kind === "participant" ? (
			tileNode(item.participant)
		) : (
			<OverflowTile
				key="overflow"
				count={fit.overflowCount}
				onClick={() => onParticipantsOpenChange(true)}
				style={
					measured
						? {
								width: fit.layout.tileWidth,
								height: fit.layout.tileHeight,
							}
						: undefined
				}
			/>
		);

	return (
		<section className="relative flex h-full items-center justify-center px-3 pt-24 pb-28 md:px-6">
			<div ref={ref} className="flex size-full items-center justify-center">
				{focused && measured ? (
					<FocusStage
						tiles={tiles}
						focused={focused}
						selfJid={selfJid}
						localStream={localStream}
						landscape={landscape}
						onFocus={setFocusedJid}
					/>
				) : measured ? (
					<div
						className="flex flex-col items-center justify-center"
						style={{ gap: GAP }}
					>
						{rows.map((row) => (
							<div
								key={
									row[0]?.kind === "participant"
										? row[0].participant.jid
										: "overflow"
								}
								className="flex justify-center"
								style={{ gap: GAP }}
							>
								{row.map(itemNode)}
							</div>
						))}
					</div>
				) : (
					<div className="grid w-full max-w-4xl grid-cols-1 gap-3 sm:grid-cols-2">
						{tiles.map(tileNode)}
					</div>
				)}
			</div>

			{participantsOpen && (
				<CallParticipantsPanel
					participants={tiles}
					selfJid={selfJid}
					onClose={() => onParticipantsOpenChange(false)}
					onSelect={(jid) => {
						setFocusedJid(jid);
						onParticipantsOpenChange(false);
					}}
				/>
			)}
		</section>
	);
}
