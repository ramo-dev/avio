import type { ReactNode } from "react";
import { Button } from "#/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { cn } from "#/lib/utils";

export function CallControl({
	label,
	active,
	onClick,
	children,
	className,
}: {
	label: string;
	active?: boolean;
	onClick: () => void;
	children: ReactNode;
	className?: string;
}) {
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						type="button"
						size="icon"
						aria-label={label}
						aria-pressed={active}
						onClick={onClick}
						className={cn(
							"size-11 shrink-0 rounded-full bg-white/[0.08] text-white transition hover:bg-white/15 active:scale-95",
							active && "bg-white/20",
							className,
						)}
					/>
				}
			>
				{children}
			</TooltipTrigger>
			<TooltipContent>{label}</TooltipContent>
		</Tooltip>
	);
}
