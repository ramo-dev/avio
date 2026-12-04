import {
	RiEditLine,
	RiLogoutBoxRLine,
	RiSettings3Line,
	RiUserSmileLine,
} from "@remixicon/react";
import { useState } from "react";
import { StatusDialog } from "#/components/chat/common/account-menu/status-dialog";
import { ConnectionBadge } from "#/components/common/connection-badge/connection-badge";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { useAvatar } from "#/hooks/use-avatar";
import { useSettings } from "#/hooks/use-settings";
import { useXmppActions, useXmppState } from "#/hooks/xmpp/use-xmpp";
import { setPresenceShow } from "#/lib/settings/status-preferences";
import { displayJidName } from "#/lib/xmpp/jid";
import { useSettings as useSettingsDialog } from "#/providers/settings-provider";
import type { OwnPresenceShow } from "#/types/xmpp";

const STATUS_OPTIONS: { value: OwnPresenceShow; label: string }[] = [
	{ value: "online", label: "Online" },
	{ value: "away", label: "Away" },
	{ value: "busy", label: "Busy" },
	{ value: "invisible", label: "Invisible" },
];

export function AccountMenu({ onOpen }: { onOpen?: () => void }) {
	const state = useXmppState();
	const actions = useXmppActions();
	const { presence } = useSettings();
	const { setOpen: setSettingsOpen } = useSettingsDialog();
	const [statusOpen, setStatusOpen] = useState(false);
	const jid = state.account?.bareJid ?? state.connection.jid ?? "";
	const name = displayJidName(jid);
	const avatar = useAvatar(jid || null);

	return (
		<>
			<DropdownMenu
				onOpenChange={(open) => {
					if (open) onOpen?.();
				}}
			>
				<DropdownMenuTrigger
					render={
						<Button
							variant="ghost"
							size="icon"
							className="rounded-full"
							aria-label="Account menu"
						/>
					}
				>
					<UserAvatar jid={jid} name={name} src={avatar} size="lg" />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-60">
					<DropdownMenuGroup>
						<DropdownMenuLabel className="flex flex-col gap-1">
							<span className="font-medium text-foreground">{name}</span>
							<span className="truncate text-xs font-normal text-muted-foreground">
								{jid}
							</span>
							{presence.status && (
								<span className="truncate text-xs font-normal text-muted-foreground">
									{presence.status}
								</span>
							)}
							<ConnectionBadge
								status={state.connection.status}
								className="mt-1"
							/>
						</DropdownMenuLabel>
						<DropdownMenuSeparator />
						<DropdownMenuSub>
							<DropdownMenuSubTrigger>
								<RiUserSmileLine />
								Status
							</DropdownMenuSubTrigger>
							<DropdownMenuSubContent>
								<DropdownMenuRadioGroup
									value={presence.show}
									onValueChange={(value) =>
										setPresenceShow(value as OwnPresenceShow)
									}
								>
									{STATUS_OPTIONS.map((option) => (
										<DropdownMenuRadioItem
											key={option.value}
											value={option.value}
										>
											{option.label}
										</DropdownMenuRadioItem>
									))}
								</DropdownMenuRadioGroup>
								<DropdownMenuSeparator />
								<DropdownMenuItem onClick={() => setStatusOpen(true)}>
									<RiEditLine />
									Set status message…
								</DropdownMenuItem>
							</DropdownMenuSubContent>
						</DropdownMenuSub>
						<DropdownMenuItem onClick={() => setSettingsOpen(true)}>
							<RiSettings3Line />
							Settings
						</DropdownMenuItem>
						<DropdownMenuSeparator />
						<DropdownMenuItem onClick={() => void actions.disconnect()}>
							<RiLogoutBoxRLine />
							Disconnect
						</DropdownMenuItem>
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
			<StatusDialog open={statusOpen} onOpenChange={setStatusOpen} />
		</>
	);
}
