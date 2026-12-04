import { useState } from "react";
import {
	AttachmentError,
	AttachmentLoading,
} from "#/components/chat/messages/message-attachments/attachment-status";
import { useAttachmentBlob } from "#/hooks/use-attachment-blob";
import { cn } from "#/lib/utils";
import type { MessageAttachment } from "#/types/attachment";

export function AttachmentImage({
	attachment,
	onOpen,
	flush = false,
}: {
	attachment: MessageAttachment;
	onOpen: (src: string) => void;
	flush?: boolean;
}) {
	const { src, loading, error, reload } = useAttachmentBlob(attachment, true);
	const [imageFailed, setImageFailed] = useState(false);

	if (loading) {
		return <AttachmentLoading name={attachment.name} size={attachment.size} />;
	}

	if (error || imageFailed || !src) {
		return (
			<AttachmentError
				name={attachment.name}
				message={
					error
						? "Could not decrypt this image."
						: "The image preview could not be loaded."
				}
				onRetry={reload}
			/>
		);
	}

	return (
		<button
			type="button"
			onClick={() => onOpen(src)}
			className={cn(
				"block w-full overflow-hidden text-left",
				!flush && "rounded border border-border/40",
			)}
			aria-label={`Open ${attachment.name}`}
		>
			<img
				src={src}
				alt={attachment.name}
				loading="lazy"
				onError={() => setImageFailed(true)}
				className={cn(
					"w-full object-cover",
					flush ? "max-h-[420px]" : "max-h-72 rounded",
				)}
			/>
		</button>
	);
}
