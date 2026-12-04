import { RiDeleteBin6Line, RiForbidLine, RiPencilLine } from "@remixicon/react";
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
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Input } from "#/components/ui/input";
import { useXmppActions, useXmppState } from "#/hooks/xmpp/use-xmpp";
import { bareJid } from "#/lib/xmpp/jid";

type ConfirmAction = "remove" | "block" | null;

export function ContactManagement({ jid }: { jid: string }) {
	const state = useXmppState();
	const actions = useXmppActions();
	const navigate = useNavigate();
	const contact = state.contacts[jid];
	const blocked = state.blockedJids.includes(bareJid(jid));
	const [renameOpen, setRenameOpen] = useState(false);
	const [name, setName] = useState(contact?.name ?? "");
	const [confirm, setConfirm] = useState<ConfirmAction>(null);

	function openRename() {
		setName(contact?.name ?? "");
		setRenameOpen(true);
	}

	async function rename() {
		await actions.renameContact(jid, name);
		setRenameOpen(false);
		toast.success("Contact renamed.", { id: "contact-rename" });
	}

	async function remove() {
		await actions.removeContact(jid);
		setConfirm(null);
		void navigate({ to: "/chat" });
		toast.success("Contact removed.", { id: "contact-remove" });
	}

	async function block() {
		await actions.blockContact(jid);
		setConfirm(null);
		toast.success("Contact blocked.", { id: "contact-block" });
	}

	async function unblock() {
		await actions.unblockContact(jid);
		toast.success("Contact unblocked.", { id: "contact-block" });
	}

	return (
		<section className="overflow-hidden rounded-xl border border-border bg-card">
			<header className="border-b border-border px-4 py-3">
				<h4 className="text-sm font-medium">Contact</h4>
				<p className="text-xs leading-relaxed text-muted-foreground">
					{blocked
						? "This contact is blocked and cannot message you."
						: "Rename, remove, or block this contact on the server."}
				</p>
			</header>
			<div className="divide-y divide-border">
				<div className="flex items-center justify-between gap-4 px-4 py-3">
					<div className="min-w-0">
						<p className="text-sm font-medium">Rename</p>
						<p className="text-xs text-muted-foreground">
							{contact?.name || "No local name"}
						</p>
					</div>
					<Button
						type="button"
						size="sm"
						variant="outline"
						className="shrink-0 gap-1.5"
						onClick={openRename}
					>
						<RiPencilLine className="size-4" />
						Rename
					</Button>
				</div>
				<div className="flex items-center justify-between gap-4 px-4 py-3">
					<div className="min-w-0">
						<p className="text-sm font-medium">
							{blocked ? "Unblock" : "Block"}
						</p>
						<p className="text-xs text-muted-foreground">
							{blocked
								? "Allow this contact to message you again."
								: "Stop messages and presence from this contact."}
						</p>
					</div>
					<Button
						type="button"
						size="sm"
						variant="outline"
						className="shrink-0 gap-1.5"
						onClick={() => (blocked ? void unblock() : setConfirm("block"))}
					>
						<RiForbidLine className="size-4" />
						{blocked ? "Unblock" : "Block"}
					</Button>
				</div>
				<div className="flex items-center justify-between gap-4 px-4 py-3">
					<div className="min-w-0">
						<p className="text-sm font-medium">Remove contact</p>
						<p className="text-xs text-muted-foreground">
							Remove the roster entry. The chat stays on this device.
						</p>
					</div>
					<Button
						type="button"
						size="sm"
						variant="destructive"
						className="shrink-0 gap-1.5"
						onClick={() => setConfirm("remove")}
					>
						<RiDeleteBin6Line className="size-4" />
						Remove
					</Button>
				</div>
			</div>

			<Dialog open={renameOpen} onOpenChange={setRenameOpen}>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle>Rename contact</DialogTitle>
						<DialogDescription>
							The name is stored on your XMPP account and synced to your other
							clients.
						</DialogDescription>
					</DialogHeader>
					<Input
						value={name}
						placeholder={jid}
						aria-label="Contact name"
						onChange={(event) => setName(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === "Enter") {
								event.preventDefault();
								void rename();
							}
						}}
					/>
					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							onClick={() => setRenameOpen(false)}
						>
							Cancel
						</Button>
						<Button type="button" onClick={() => void rename()}>
							Save
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<AlertDialog
				open={confirm !== null}
				onOpenChange={(open) => {
					if (!open) setConfirm(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							{confirm === "block" ? "Block contact?" : "Remove contact?"}
						</AlertDialogTitle>
						<AlertDialogDescription>
							{confirm === "block"
								? "Blocked contacts cannot send you messages or see your presence. You can unblock them later."
								: "This removes the roster entry from your account. The local chat history is not deleted."}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={() =>
								confirm === "block" ? void block() : void remove()
							}
						>
							{confirm === "block" ? "Block" : "Remove"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</section>
	);
}
