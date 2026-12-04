import { cn } from "#/lib/utils";

export function OverflowTile({
	count,
	onClick,
	className,
	style,
}: {
	count: number;
	onClick?: () => void;
	className?: string;
	style?: React.CSSProperties;
}) {
	return (
		<button
			type="button"
			style={style}
			onClick={onClick}
			title={`Show ${count} more participants`}
			aria-label={`Show ${count} more participants`}
			className={cn(
				"flex aspect-video flex-col items-center justify-center gap-0.5 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl transition-colors duration-150 hover:border-white/25 focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none",
				className,
			)}
		>
			<span className="text-2xl font-semibold text-white/75 tabular-nums">
				+{count}
			</span>
			<span className="text-xs text-white/40">others</span>
		</button>
	);
}
