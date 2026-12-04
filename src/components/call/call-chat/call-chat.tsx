import { RiCloseLine, RiSendPlane2Line } from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import { Button } from "#/components/ui/button";
import { useXmppActions, useXmppState } from "#/hooks/xmpp/use-xmpp";
import { cn } from "#/lib/utils";
import { useOmemo } from "#/providers/omemo-provider";

export function CallChat({
	peerJid,
	peerName,
	onClose,
}: {
	peerJid: string;
	peerName: string;
	onClose: () => void;
}) {
	const state = useXmppState();
	const actions = useXmppActions();
	const omemo = useOmemo();
	const [body, setBody] = useState("");
	const [sending, setSending] = useState(false);
	const scrollRef = useRef<HTMLDivElement>(null);
	const messages = state.conversations[peerJid]?.messages.slice(-40) ?? [];

	useEffect(() => {
		const node = scrollRef.current;
		if (node) node.scrollTop = node.scrollHeight;
	});

	async function send() {
		const text = body.trim();
		if (!text || sending) return;
		setSending(true);
		try {
			if (omemo.isEncryptionIntended(peerJid)) {
				if (omemo.status !== "ready") {
					toast.error("Unlock OMEMO to send encrypted messages.", {
						id: "call-chat-send",
					});
					return;
				}
				const result = await omemo.sendMessage(peerJid, text);
				if (!result.message) return;
			} else {
				await actions.sendMessage(peerJid, text);
			}
			setBody("");
		} finally {
			setSending(false);
		}
	}

	return (
		<aside className="absolute inset-y-0 right-0 z-30 w-full max-w-[22rem] p-3 md:relative md:pl-0">
			<div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/70 backdrop-blur-xl">
				<header className="flex items-center justify-between px-4 py-3">
					<div className="flex items-center gap-2.5">
						<UserAvatar jid={peerJid} name={peerName} size="sm" />
						<p className="truncate text-sm font-semibold">Chat</p>
					</div>
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						className="text-white/60 hover:bg-white/10 hover:text-white"
						aria-label="Close chat"
						onClick={onClose}
					>
						<RiCloseLine />
					</Button>
				</header>
				<div
					ref={scrollRef}
					className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 pb-3"
				>
					{messages.length === 0 && (
						<p className="py-8 text-center text-xs text-white/40">
							No messages yet.
						</p>
					)}
					{messages.map((message) => (
						<div
							key={message.id}
							className={cn(
								"max-w-[80%] rounded-2xl px-3.5 py-2 text-sm select-text",
								message.direction === "outgoing"
									? "self-end rounded-br-md bg-blue-600 text-white"
									: "self-start rounded-bl-md bg-white/[0.08]",
							)}
						>
							{message.body || message.attachments?.[0]?.name || "…"}
						</div>
					))}
				</div>
				<form
					className="p-3"
					onSubmit={(event) => {
						event.preventDefault();
						void send();
					}}
				>
					<div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pr-1 pl-4">
						<input
							value={body}
							onChange={(event) => setBody(event.target.value)}
							placeholder="Message"
							aria-label="Message"
							className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/35 focus:outline-none"
						/>
						<Button
							type="submit"
							size="icon-sm"
							className="rounded-full bg-blue-600 text-white hover:bg-blue-500"
							aria-label="Send message"
							disabled={!body.trim() || sending}
						>
							<RiSendPlane2Line />
						</Button>
					</div>
				</form>
			</div>
		</aside>
	);
}
