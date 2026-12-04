import { RiImageLine } from "@remixicon/react";
import { useState } from "react";
import { AttachmentFile } from "#/components/chat/messages/message-attachments/attachment-file";
import { AttachmentImage } from "#/components/chat/messages/message-attachments/attachment-image";
import { MessageAudio } from "#/components/chat/messages/message-audio/message-audio";
import { MessageVideo } from "#/components/chat/messages/message-video/message-video";
import { Dialog, DialogContent, DialogTitle } from "#/components/ui/dialog";
import { cn } from "#/lib/utils";
import type { MessageAttachment } from "#/types/attachment";

interface ActiveImage {
	attachment: MessageAttachment;
	src: string;
}

export function MessageAttachments({
	attachments,
	outgoing,
	flush = false,
}: {
	attachments: MessageAttachment[];
	outgoing: boolean;
	flush?: boolean;
}) {
	const [active, setActive] = useState<ActiveImage | null>(null);

	if (attachments.length === 0) return null;

	return (
		<>
			<div
				className={cn("flex flex-col gap-2", flush ? "w-full gap-0" : "mt-2")}
			>
				{attachments.map((attachment) => {
					if (attachment.kind === "image") {
						return (
							<AttachmentImage
								key={attachment.id}
								attachment={attachment}
								onOpen={(src) => setActive({ attachment, src })}
								flush={flush}
							/>
						);
					}

					if (attachment.kind === "video") {
						return (
							<MessageVideo
								key={attachment.id}
								attachment={attachment}
								flush={flush}
							/>
						);
					}

					if (attachment.kind === "audio") {
						return <MessageAudio key={attachment.id} attachment={attachment} />;
					}

					return (
						<AttachmentFile
							key={attachment.id}
							attachment={attachment}
							outgoing={outgoing}
						/>
					);
				})}
			</div>

			<Dialog
				open={active !== null}
				onOpenChange={(open) => {
					if (!open) setActive(null);
				}}
			>
				<DialogContent className="max-w-3xl gap-3 p-3 sm:max-w-3xl">
					<DialogTitle className="flex items-center gap-2 truncate pr-8 text-sm font-medium">
						<RiImageLine className="size-4" />
						{active?.attachment.name}
					</DialogTitle>
					{active && (
						<img
							src={active.src}
							alt={active.attachment.name}
							className="max-h-[75dvh] w-full rounded-lg object-contain"
						/>
					)}
				</DialogContent>
			</Dialog>
		</>
	);
}
