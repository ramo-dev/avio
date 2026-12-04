import { RiCloseLine } from "@remixicon/react";
import { Composer } from "#/components/chat/composer/composer";
import { MessageList } from "#/components/chat/messages/message-list/message-list";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import { Button } from "#/components/ui/button";
import { useXmppState } from "#/hooks/xmpp/use-xmpp";
import { displayJidName } from "#/lib/xmpp/jid";

export function CallChat({
	peerJid,
	peerName,
	open,
	onClose,
}: {
	peerJid: string;
	peerName: string;
	open: boolean;
	onClose: () => void;
}) {
	const state = useXmppState();
	const conversation = state.conversations[peerJid];
	const isGroup =
		conversation?.kind === "group" || Boolean(state.rooms[peerJid]);
	const messages = conversation?.messages ?? [];

	return (
		<aside
			aria-hidden={!open}
			inert={!open}
			className="flex size-full min-h-0 flex-col border-border bg-background text-foreground max-md:border-t md:border-l"
		>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-3">
				<UserAvatar jid={peerJid} name={peerName} size="sm" />
				<div className="min-w-0 flex-1">
					<p className="truncate text-sm font-semibold">{peerName}</p>
					<p className="text-xs text-muted-foreground">
						{isGroup ? "Group chat" : "Call chat"}
					</p>
				</div>
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					aria-label="Close chat"
					onClick={onClose}
				>
					<RiCloseLine />
				</Button>
			</header>
			<div className="min-h-0 flex-1">
				<MessageList
					jid={peerJid}
					messages={messages}
					contactName={peerName}
					typing={false}
					currentUserJid={state.account?.bareJid}
					resolveSenderName={
						isGroup ? (senderJid) => displayJidName(senderJid) : undefined
					}
				/>
			</div>
			<Composer
				jid={peerJid}
				contactName={peerName}
				disabled={state.connection.status !== "connected"}
				variant="panel"
			/>
		</aside>
	);
}
