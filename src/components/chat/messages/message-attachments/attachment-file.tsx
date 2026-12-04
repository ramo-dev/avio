import {
	RiDownloadLine,
	RiFileLine,
	RiLoader4Line,
	RiLockLine,
} from "@remixicon/react";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { Card } from "#/components/ui/card";
import { formatBytes } from "#/lib/chat/attachments";
import { saveEncryptedAttachment } from "#/lib/uploads/encrypted-attachment";
import { cn } from "#/lib/utils";
import type { MessageAttachment } from "#/types/attachment";

export function AttachmentFile({
	attachment,
	outgoing,
}: {
	attachment: MessageAttachment;
	outgoing: boolean;
}) {
	const [saving, setSaving] = useState(false);
	const encrypted = Boolean(attachment.encryption);

	const card = (
		<Card
			size="sm"
			className={cn(
				"w-48 max-w-full flex-row items-center gap-2.5 rounded-md bg-inherit p-2.5 transition-colors",
				outgoing
					? "border-primary-foreground/20 bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/20"
					: "hover:bg-muted/60",
			)}
		>
			<span className="grid size-9 shrink-0 place-items-center rounded bg-background/15 text-current">
				{encrypted ? (
					<RiLockLine className="size-4" />
				) : (
					<RiFileLine className="size-4" />
				)}
			</span>
			<span className="min-w-0 flex-1">
				<span className="block truncate text-sm font-medium">
					{attachment.name}
				</span>
				<span className="block truncate text-xs opacity-70">
					{formatBytes(attachment.size) || "Attachment"}
					{encrypted ? " · Encrypted" : ""}
				</span>
			</span>
			{saving ? (
				<RiLoader4Line className="size-4 shrink-0 animate-spin opacity-70" />
			) : (
				<RiDownloadLine className="size-4 shrink-0 opacity-70" />
			)}
		</Card>
	);

	if (!encrypted) {
		return (
			<a
				href={attachment.url}
				download={attachment.name}
				target="_blank"
				rel="noreferrer"
				className="w-fit max-w-full"
			>
				{card}
			</a>
		);
	}

	async function save() {
		setSaving(true);
		try {
			await saveEncryptedAttachment(attachment);
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: "The encrypted file could not be downloaded.",
				{ id: "encrypted-attachment" },
			);
		} finally {
			setSaving(false);
		}
	}

	return (
		<button
			type="button"
			onClick={() => void save()}
			disabled={saving}
			className="w-fit max-w-full text-left"
			aria-label={`Download encrypted file ${attachment.name}`}
		>
			{card}
		</button>
	);
}
