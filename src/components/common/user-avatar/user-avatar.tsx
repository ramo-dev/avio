import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import { avatarInitials } from "#/lib/format/avatar";
import { cn } from "#/lib/utils";

interface UserAvatarProps {
	jid: string;
	name?: string;
	src?: string | null;
	className?: string;
	size?: "default" | "sm" | "lg";
}

export function UserAvatar({
	jid,
	name,
	src,
	className,
	size,
}: UserAvatarProps) {
	return (
		<Avatar size={size} className={cn("border border-border", className)}>
			{src && <AvatarImage src={src} alt="" />}
			<AvatarFallback className="bg-muted text-xs font-semibold text-muted-foreground">
				{avatarInitials(name, jid)}
			</AvatarFallback>
		</Avatar>
	);
}
