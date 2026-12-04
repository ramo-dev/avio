import { RiGroupLine } from "@remixicon/react";
import { cn } from "#/lib/utils";

export function CallParticipantsBadge({
	count,
	onClick,
	className,
}: {
	count: number;
	onClick?: () => void;
	className?: string;
}) {
	const classes = cn(
		"inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-white/70 tabular-nums backdrop-blur-xl",
		onClick &&
			"cursor-pointer transition-colors hover:border-white/20 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none",
		className,
	);
	const label = `${count} participants`;

	if (onClick) {
		return (
			<button
				type="button"
				onClick={onClick}
				className={classes}
				aria-label={`Show ${label}`}
				title={label}
			>
				<RiGroupLine className="size-3.5" />
				{count}
			</button>
		);
	}

	return (
		<span className={classes} title={label}>
			<RiGroupLine className="size-3.5" />
			{count}
		</span>
	);
}
