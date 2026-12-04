import {
	RiDeleteBin6Line,
	RiFileCopyLine,
	RiMore2Line,
	RiPhoneLine,
	RiSearchLine,
	RiUserLine,
	RiVideoOnLine,
} from "@remixicon/react";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "react-hot-toast";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "#/components/ui/alert-dialog";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { useSettings } from "#/hooks/use-settings";
import { useXmppActions, useXmppState } from "#/hooks/xmpp/use-xmpp";
import { clearConversationCallHistory } from "#/lib/storage/call-history";
import { displayJidName } from "#/lib/xmpp/jid";
import { useCall } from "#/providers/call-provider";
import type { CallKind } from "#/types/call";
import type { ConversationKind } from "#/types/chat";

export function HeaderActions({
	jid,
	kind,
	searchOpen,
	onToggleSearch,
	onOpenInfo,
}: {
	jid: string;
	kind: ConversationKind;
	searchOpen: boolean;
	onToggleSearch: () => void;
	onOpenInfo: () => void;
}) {
	const actions = useXmppActions();
	const navigate = useNavigate();
	const { calls } = useSettings();
	const state = useXmppState();
	const { startCall, startGroupCall } = useCall();
	const name = displayJidName(jid);
	const room = state.rooms[jid];
	const groupParticipants = Object.values(room?.occupants ?? {})
		.filter(
			(occupant) => occupant.jid && occupant.jid !== state.account?.bareJid,
		)
		.map((occupant) => ({
			jid: occupant.jid as string,
			name: occupant.nick,
		}));

	function call(kind: CallKind) {
		if (kind === "audio" || kind === "video") {
			if (room) startGroupCall(jid, name, kind, groupParticipants);
			else startCall(jid, name, kind);
		}
	}
	const [clearOpen, setClearOpen] = useState(false);

	async function copyJid() {
		try {
			await navigator.clipboard.writeText(jid);
			toast.success("JID copied");
		} catch {
			toast.error("Could not copy the JID");
		}
	}

	function clearChat() {
		const account = state.account?.bareJid;
		if (account) clearConversationCallHistory(account, jid);
		actions.deleteConversation(jid);
		setClearOpen(false);
		void navigate({ to: "/chat" });
	}

	return (
		<>
			{calls.ui && (
				<>
					<Tooltip>
						<TooltipTrigger
							render={
								<Button
									variant="ghost"
									size="icon-sm"
									onClick={() => call("audio")}
									aria-label="Start audio call"
								/>
							}
						>
							<RiPhoneLine />
						</TooltipTrigger>
						<TooltipContent>Audio call</TooltipContent>
					</Tooltip>
					<Tooltip>
						<TooltipTrigger
							render={
								<Button
									variant="ghost"
									size="icon-sm"
									onClick={() => call("video")}
									aria-label="Start video call"
								/>
							}
						>
							<RiVideoOnLine />
						</TooltipTrigger>
						<TooltipContent>Video call</TooltipContent>
					</Tooltip>
				</>
			)}
			<Tooltip>
				<TooltipTrigger
					render={
						<Button
							variant={searchOpen ? "secondary" : "ghost"}
							size="icon-sm"
							onClick={onToggleSearch}
							aria-label="Search in conversation"
						/>
					}
				>
					<RiSearchLine />
				</TooltipTrigger>
				<TooltipContent>Search</TooltipContent>
			</Tooltip>

			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Conversation actions"
						/>
					}
				>
					<RiMore2Line />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end">
					<DropdownMenuItem onClick={onOpenInfo}>
						<RiUserLine />
						{kind === "group" ? "Group info" : "Contact info"}
					</DropdownMenuItem>
					<DropdownMenuItem onClick={() => void copyJid()}>
						<RiFileCopyLine />
						Copy JID
					</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem
						variant="destructive"
						onClick={() => setClearOpen(true)}
					>
						<RiDeleteBin6Line />
						Clear chat
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>

			<AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Clear this chat?</AlertDialogTitle>
						<AlertDialogDescription>
							This removes the local message history for this conversation.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction variant="destructive" onClick={clearChat}>
							Clear chat
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
