import { useCallback } from "react";
import { useXmppActions } from "#/hooks/xmpp/use-xmpp";
import { type OmemoContextValue, useOmemo } from "#/providers/omemo-provider";
import type { MessageAttachment } from "#/types/attachment";
import type { XmppStore } from "#/types/store";

export function useSendFiles(jid: string) {
	const actions = useXmppActions();
	const omemo = useOmemo();

	return useCallback(
		async (
			files: File[],
			caption: string,
			onProgress?: (index: number, percent: number) => void,
		) => {
			if (omemo.isEncryptionEnabled(jid)) {
				await sendEncryptedFiles({
					jid,
					files,
					caption,
					omemo,
					actions,
					onProgress,
				});
				return;
			}

			const attachments: MessageAttachment[] = [];
			for (const [index, file] of files.entries()) {
				attachments.push(
					await actions.uploadAttachment(file, (percent) =>
						onProgress?.(index, percent),
					),
				);
			}

			const message = await actions.sendMessage(jid, caption, attachments);
			if (!message) throw new Error("The attachment message was not sent.");
		},
		[actions, jid, omemo],
	);
}

async function sendEncryptedFiles({
	jid,
	files,
	caption,
	omemo,
	actions,
	onProgress,
}: {
	jid: string;
	files: File[];
	caption: string;
	omemo: OmemoContextValue;
	actions: XmppStore;
	onProgress?: (index: number, percent: number) => void;
}) {
	// XEP-0454 defines one aesgcm URL per OMEMO body, so each file is its own
	// message and the caption goes first as encrypted text.
	if (caption.trim()) {
		const captionMessage = await omemo.sendMessage(jid, caption);
		if (!captionMessage.message) {
			throw new Error("The encrypted attachment caption was not sent.");
		}
	}

	for (const [index, file] of files.entries()) {
		const upload = await actions.uploadEncryptedAttachment(file, (percent) =>
			onProgress?.(index, percent),
		);
		const result = await omemo.sendMessage(jid, upload.body, undefined, {
			attachments: [upload.attachment],
			localBody: "",
		});
		if (!result.message) {
			throw new Error("The encrypted attachment message was not sent.");
		}
	}
}
