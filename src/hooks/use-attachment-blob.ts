import { useEffect, useState } from "react";
import { loadEncryptedAttachment } from "#/lib/uploads/encrypted-attachment";
import type { MessageAttachment } from "#/types/attachment";

export interface AttachmentBlobState {
	src: string | null;
	loading: boolean;
	error: boolean;
	reload: () => void;
}

function initialState(
	attachment: MessageAttachment,
	enabled: boolean,
): Omit<AttachmentBlobState, "reload"> {
	if (!enabled) return { src: null, loading: false, error: false };
	if (!attachment.encryption) {
		return { src: attachment.url, loading: false, error: false };
	}
	return { src: null, loading: false, error: false };
}

/**
 * Resolves an attachment to a displayable URL.
 *
 * Plain attachments use their remote URL directly. Encrypted attachments are
 * fetched and decrypted immediately; `reload` retries after an OMEMO unlock.
 */
export function useAttachmentBlob(
	attachment: MessageAttachment,
	enabled: boolean,
): AttachmentBlobState {
	const encrypted = Boolean(attachment.encryption);
	const { url } = attachment;
	const [attempt, setAttempt] = useState(0);
	const [state, setState] = useState<Omit<AttachmentBlobState, "reload">>(() =>
		initialState(attachment, enabled),
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: attempt is a retry counter that must re-run the effect.
	useEffect(() => {
		if (!enabled) {
			setState({ src: null, loading: false, error: false });
			return;
		}
		if (!encrypted) {
			setState({ src: url, loading: false, error: false });
			return;
		}

		let cancelled = false;
		let objectUrl: string | null = null;
		setState({ src: null, loading: true, error: false });

		void loadEncryptedAttachment(attachment)
			.then((blob) => {
				if (cancelled) return;
				objectUrl = URL.createObjectURL(blob);
				setState({ src: objectUrl, loading: false, error: false });
			})
			.catch(() => {
				if (!cancelled) {
					setState({ src: null, loading: false, error: true });
				}
			});

		return () => {
			cancelled = true;
			if (objectUrl) URL.revokeObjectURL(objectUrl);
		};
	}, [attachment, attempt, enabled, encrypted, url]);

	return { ...state, reload: () => setAttempt((value) => value + 1) };
}
