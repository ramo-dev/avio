import { RiShareForwardLine } from "@remixicon/react";
import type { ReactNode } from "react";
import { MessageAttachments } from "#/components/chat/messages/message-attachments/message-attachments";
import { MessageBubble } from "#/components/chat/messages/message-bubble/message-bubble";
import { MessageReplyQuote } from "#/components/chat/messages/message-reply-quote/message-reply-quote";
import { MessageDecryptionError } from "#/components/chat/messages/message-row/message-encryption";
import { MessageEncryptionMarker } from "#/components/chat/messages/message-row/message-encryption-marker";
import { MessageFooter } from "#/components/chat/messages/message-row/message-footer";
import type { MessageAttachment } from "#/types/attachment";
import type { ChatMessage, MessagePosition } from "#/types/chat";

/** Text, attachments, and the footer/meta for one message. */
function TextContent({
	message,
	senderName,
	replyToMessage,
	outgoing,
	body,
	showsBody,
	fileAttachments,
}: {
	message: ChatMessage;
	senderName: string;
	replyToMessage?: ChatMessage;
	outgoing: boolean;
	body: ReactNode;
	showsBody: boolean;
	fileAttachments: MessageAttachment[];
}) {
	return (
		<>
			{message.forwarded && (
				<div className="mb-1 flex items-center gap-1 text-[11px] font-medium opacity-70">
					<RiShareForwardLine className="size-3" />
					Forwarded
				</div>
			)}
			{message.replyTo && (
				<MessageReplyQuote
					reply={message.replyTo}
					original={replyToMessage}
					senderName={senderName}
					outgoing={outgoing}
				/>
			)}
			{message.decryptionError ? (
				<MessageDecryptionError
					reason={message.decryptionError}
					outgoing={outgoing}
				/>
			) : (
				showsBody && <div>{body}</div>
			)}
			{fileAttachments.length > 0 && (
				<MessageAttachments attachments={fileAttachments} outgoing={outgoing} />
			)}
		</>
	);
}

export function MessageBubbles({
	message,
	senderName,
	replyToMessage,
	position,
	active,
	toolbar,
	actionsOpen,
	showMeta,
	onRetry,
	body,
	showsBody,
	mediaAttachments,
	fileAttachments,
	hasTextContent,
}: {
	message: ChatMessage;
	senderName: string;
	replyToMessage?: ChatMessage;
	position: MessagePosition;
	active?: boolean;
	toolbar?: ReactNode;
	actionsOpen: boolean;
	showMeta: boolean;
	onRetry?: () => void;
	body: ReactNode;
	showsBody: boolean;
	mediaAttachments: MessageAttachment[];
	fileAttachments: MessageAttachment[];
	hasTextContent: boolean;
}) {
	const outgoing = message.direction === "outgoing";
	const footer = showMeta ? (
		<MessageFooter
			message={message}
			onRetry={message.encrypted ? undefined : onRetry}
		/>
	) : undefined;
	const props = {
		direction: message.direction,
		position,
		active,
		encryption: <MessageEncryptionMarker message={message} />,
	};

	if (mediaAttachments.length === 0) {
		return (
			<MessageBubble
				{...props}
				actions={toolbar}
				actionsOpen={actionsOpen}
				footer={footer}
			>
				<TextContent
					message={message}
					senderName={senderName}
					replyToMessage={replyToMessage}
					outgoing={outgoing}
					body={body}
					showsBody={showsBody}
					fileAttachments={fileAttachments}
				/>
			</MessageBubble>
		);
	}

	return (
		<>
			<MessageBubble
				{...props}
				flush
				actions={hasTextContent ? undefined : toolbar}
				actionsOpen={actionsOpen}
				footer={hasTextContent ? undefined : footer}
			>
				<MessageAttachments
					attachments={mediaAttachments}
					outgoing={outgoing}
					flush
				/>
			</MessageBubble>
			{hasTextContent && (
				<MessageBubble
					{...props}
					position={position === "single" ? "single" : "last"}
					actions={toolbar}
					actionsOpen={actionsOpen}
					footer={footer}
				>
					<TextContent
						message={message}
						senderName={senderName}
						replyToMessage={replyToMessage}
						outgoing={outgoing}
						body={body}
						showsBody={showsBody}
						fileAttachments={fileAttachments}
					/>
				</MessageBubble>
			)}
		</>
	);
}
