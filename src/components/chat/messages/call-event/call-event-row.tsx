import { RiPhoneLine } from "@remixicon/react";
import { formatDuration, formatMessageTime } from "#/lib/format/time";
import { cn } from "#/lib/utils";
import type { CallEvent } from "#/types/call";

const TITLES: Record<CallEvent["status"], string> = {
	active: "Call in progress…",
	ended: "Call ended",
	missed: "Missed call",
	failed: "Call failed",
	declined: "Call declined",
};

function subtitle(event: CallEvent): string {
	if (event.status === "missed") {
		return event.direction === "outgoing" ? "No answer" : "No one answered";
	}
	if (event.status === "failed") return "Something went wrong";
	if (event.status === "declined") {
		return event.direction === "outgoing" ? "Call declined" : "You declined";
	}
	if (event.status === "active") return "You answered";
	return event.durationSeconds
		? `You answered · ${formatDuration(event.durationSeconds)}`
		: "Call ended";
}

export function CallEventRow({
	event,
	timestamp,
}: {
	event: CallEvent;
	timestamp: number;
}) {
	const positive = event.status === "active";
	const negative =
		event.status === "missed" ||
		event.status === "declined" ||
		event.status === "failed";

	return (
		<div className="flex justify-center py-1">
			<div className="flex w-full max-w-lg items-center gap-3 rounded-xl border border-border bg-card px-3 py-2.5 text-card-foreground">
				<span
					className={cn(
						"grid size-9 shrink-0 place-items-center rounded-full",
						positive
							? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
							: negative
								? "bg-red-500/15 text-red-600 dark:text-red-400"
								: "bg-muted text-muted-foreground",
					)}
				>
					<RiPhoneLine className="size-4" />
				</span>
				<div className="min-w-0 flex-1">
					<p className="truncate text-sm font-medium">{TITLES[event.status]}</p>
					<p className="truncate text-xs text-muted-foreground">
						{subtitle(event)}
					</p>
				</div>
				<span className="shrink-0 text-[0.7rem] text-muted-foreground">
					{formatMessageTime(timestamp)}
				</span>
			</div>
		</div>
	);
}
