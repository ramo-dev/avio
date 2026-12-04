import {
	RiCameraOffLine,
	RiCloseLine,
	RiMicOffLine,
	RiSearchLine,
} from "@remixicon/react";
import { useMemo, useState } from "react";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import { Button } from "#/components/ui/button";
import type { CallParticipant } from "#/types/call";

export function CallParticipantsPanel({
	participants,
	selfJid,
	onSelect,
	onClose,
}: {
	participants: CallParticipant[];
	selfJid: string;
	onSelect: (jid: string) => void;
	onClose: () => void;
}) {
	const [query, setQuery] = useState("");
	const search = query.trim().toLowerCase();
	const filtered = useMemo(
		() =>
			participants.filter(
				(participant) =>
					!search ||
					participant.name.toLowerCase().includes(search) ||
					participant.jid.toLowerCase().includes(search),
			),
		[participants, search],
	);

	return (
		<div className="absolute right-3 bottom-28 left-3 z-30 flex max-h-[70%] flex-col rounded-2xl border border-white/10 bg-neutral-900/90 p-3 shadow-xl shadow-black/40 backdrop-blur-xl sm:right-3 sm:left-auto sm:w-80">
			<div className="flex items-center justify-between gap-2">
				<div>
					<p className="text-sm font-semibold">Participants</p>
					<p className="text-[11px] text-white/40">
						{participants.length} in this call
					</p>
				</div>
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					className="text-white/60 hover:bg-white/10 hover:text-white"
					aria-label="Close participants"
					onClick={onClose}
				>
					<RiCloseLine />
				</Button>
			</div>

			<div className="relative mt-3">
				<RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-white/35" />
				<input
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					placeholder="Find someone"
					aria-label="Find a participant"
					className="h-9 w-full rounded-full border border-white/10 bg-white/[0.04] pr-3 pl-8 text-sm text-white placeholder:text-white/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
				/>
			</div>

			<div className="mt-2 min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
				{filtered.length === 0 ? (
					<p className="px-2 py-6 text-center text-xs text-white/40">
						No one matches that name.
					</p>
				) : (
					filtered.map((participant) => {
						const isSelf = participant.jid === selfJid;
						return (
							<button
								key={participant.jid}
								type="button"
								onClick={() => onSelect(participant.jid)}
								aria-label={`Focus ${isSelf ? "yourself" : participant.name}`}
								className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none"
							>
								<UserAvatar
									jid={participant.jid}
									name={isSelf ? undefined : participant.name}
									size="sm"
									className="border-0 bg-white/[0.08]"
								/>
								<span className="min-w-0 flex-1">
									<span className="block truncate text-sm text-white/85">
										{isSelf ? "You" : participant.name}
									</span>
									<span className="block truncate text-[11px] text-white/35">
										{participant.jid}
									</span>
								</span>
								<span className="flex shrink-0 items-center gap-1 text-white/50">
									{participant.muted && <RiMicOffLine className="size-3.5" />}
									{participant.cameraOn === false && (
										<RiCameraOffLine className="size-3.5" />
									)}
								</span>
							</button>
						);
					})
				)}
			</div>
		</div>
	);
}
