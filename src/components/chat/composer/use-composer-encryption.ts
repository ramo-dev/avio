import { useCallback, useState } from "react";
import { resolveEncryptionAttention } from "#/lib/omemo/attention";
import type { OmemoContextValue } from "#/providers/omemo-provider";

interface ComposerEncryptionOptions {
	jid: string;
	isDirect: boolean;
	omemo: OmemoContextValue;
	setBody: (body: string) => void;
}

/** Per-composer OMEMO toggle, attention state, and insecure-send fallback. */
export function useComposerEncryption({
	jid,
	isDirect,
	omemo,
	setBody,
}: ComposerEncryptionOptions) {
	const [fallbackBody, setFallbackBody] = useState<string | null>(null);
	const encryptionEnabled = isDirect && omemo.isEncryptionEnabled(jid);
	const encryptionIntended = isDirect && omemo.isEncryptionIntended(jid);
	const encryptionAttention = resolveEncryptionAttention(
		isDirect,
		encryptionIntended,
		omemo.status,
	);

	const toggleEncryption = useCallback(() => {
		if (!isDirect) return;
		omemo.setEncryptionEnabled(jid, !encryptionEnabled);
	}, [encryptionEnabled, isDirect, jid, omemo]);

	const sendUnencryptedFallback = useCallback(async () => {
		if (!fallbackBody) return;
		const message = await omemo.sendUnencrypted(jid, fallbackBody);
		if (message) {
			setBody("");
			setFallbackBody(null);
		}
	}, [fallbackBody, jid, omemo, setBody]);

	return {
		encryptionEnabled,
		encryptionAttention,
		fallbackBody,
		setFallbackBody,
		toggleEncryption,
		sendUnencryptedFallback,
	};
}
