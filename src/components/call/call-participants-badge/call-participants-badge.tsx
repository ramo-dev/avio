import { RiGroupLine } from "@remixicon/react";
import { cn } from "#/lib/utils";

export function CallParticipantsBadge({
	count,
	className,
}: {
	count: number;
	className?: string;
}) {
	return (
		<span
			className={cn(
				"inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-white/70 tabular-nums backdrop-blur-xl",
				className,
			)}
			title={`${count} participants`}
		>
			<RiGroupLine className="size-3.5" />
			{count}
		</span>
	);
}
