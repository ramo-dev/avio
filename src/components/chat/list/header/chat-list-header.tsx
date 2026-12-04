import { RiCheckDoubleLine, RiGroupLine, RiMore2Line } from "@remixicon/react";
import { useState } from "react";
import { AccountMenu } from "#/components/chat/common/account-menu/account-menu";
import { NewChatDialog } from "#/components/chat/compose/new-chat-dialog/new-chat-dialog";
import { AddContactDialog } from "#/components/chat/contacts/add-contact-dialog/add-contact-dialog";
import { CreateGroupDialog } from "#/components/chat/groups/create-group-dialog/create-group-dialog";
import { NotificationMenu } from "#/components/chat/list/notification-menu/notification-menu";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { useXmppActions } from "#/hooks/xmpp/use-xmpp";

export function ChatListHeader({ count }: { count: number }) {
	const actions = useXmppActions();
	const [groupOpen, setGroupOpen] = useState(false);

	return (
		<header className="flex h-16 shrink-0 items-center gap-0.5 overflow-hidden border-b border-border px-3 md:px-2">
			<div className="min-w-0 flex-1">
				<h1 className="truncate text-lg font-semibold tracking-tight">
					Messages
				</h1>
				<p className="truncate text-xs text-muted-foreground">
					{count === 1 ? "1 chat" : `${count} chats`}
				</p>
			</div>
			<div className="md:hidden">
				<AccountMenu />
			</div>
			<div className="hidden shrink-0 items-center gap-0.5 @min-[320px]:flex">
				<NewChatDialog />
				<AddContactDialog />
				<NotificationMenu />
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button
								variant="secondary"
								size="icon"
								aria-label="Chat list actions"
							/>
						}
					>
						<RiMore2Line />
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" className="md:min-w-38">
						<DropdownMenuItem onClick={() => setGroupOpen(true)}>
							<RiGroupLine />
							New group chat
						</DropdownMenuItem>
						<DropdownMenuSeparator />
						<DropdownMenuItem onClick={actions.markAllRead}>
							<RiCheckDoubleLine />
							Mark all read
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
				<CreateGroupDialog
					key={groupOpen ? "open" : "closed"}
					open={groupOpen}
					onOpenChange={setGroupOpen}
				/>
			</div>
		</header>
	);
}
