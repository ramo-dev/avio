import {
	RiDownloadLine,
	RiErrorWarningLine,
	RiLoader4Line,
} from "@remixicon/react";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { formatBytes } from "#/lib/chat/attachments";
import { saveEncryptedAttachment } from "#/lib/uploads/encrypted-attachment";
import type { MessageAttachment } from "#/types/attachment";

export function AttachmentLoading({
	name,
	size,
	label = "Decrypting",
}: {
	name: string;
	size?: number;
	label?: string;
}) {
	return (
		<Card
			size="sm"
			className="flex-row items-center gap-2.5 border-border/60 bg-background p-2.5 text-foreground shadow-none"
		>
			<span className="grid size-9 shrink-0 place-items-center rounded bg-muted text-muted-foreground">
				<RiLoader4Line className="size-4 animate-spin" />
			</span>
			<span className="min-w-0 flex-1">
				<span className="block truncate text-sm font-medium">{name}</span>
				<span className="block truncate text-xs text-muted-foreground">
					{formatBytes(size) || "Encrypted"} · {label}…
				</span>
			</span>
		</Card>
	);
}

/** Download action that decrypts first when the attachment is encrypted. */
export function AttachmentDownload({
	attachment,
	className,
	label,
}: {
	attachment: MessageAttachment;
	className?: string;
	label?: string;
}) {
	const [saving, setSaving] = useState(false);

	if (!attachment.encryption) {
		return (
			<a
				href={attachment.url}
				download={attachment.name}
				target="_blank"
				rel="noreferrer"
				aria-label={label ?? `Download ${attachment.name}`}
				className={className}
			>
				<RiDownloadLine className="size-3.5" />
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
			disabled={saving}
			onClick={() => void save()}
			aria-label={label ?? `Download encrypted file ${attachment.name}`}
			className={className}
		>
			{saving ? (
				<RiLoader4Line className="size-3.5 animate-spin" />
			) : (
				<RiDownloadLine className="size-3.5" />
			)}
		</button>
	);
}

export function AttachmentError({
	name,
	message = "Could not decrypt this attachment.",
	onRetry,
}: {
	name: string;
	message?: string;
	onRetry?: () => void;
}) {
	return (
		<Card
			size="sm"
			className="flex-row items-center gap-2.5 border-border/60 bg-background p-2.5 text-foreground shadow-none"
		>
			<span className="grid size-9 shrink-0 place-items-center rounded bg-muted text-destructive">
				<RiErrorWarningLine className="size-4" />
			</span>
			<span className="min-w-0 flex-1">
				<span className="block truncate text-sm font-medium">{name}</span>
				<span className="block truncate text-xs text-muted-foreground">
					{message}
				</span>
			</span>
			{onRetry && (
				<Button size="xs" variant="ghost" onClick={onRetry}>
					Retry
				</Button>
			)}
		</Card>
	);
}
