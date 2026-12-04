import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useMemo,
} from "react";
import { toast } from "react-hot-toast";
import { useEncryptionPreferences } from "#/hooks/use-encryption-preferences";
import { useOmemoIncoming } from "#/hooks/use-omemo-incoming";
import { useOmemoRetryMessages } from "#/hooks/use-omemo-retry";
import { useOmemoSession } from "#/hooks/use-omemo-session";
import { useSettings } from "#/hooks/use-settings";
import { useXmppState } from "#/hooks/xmpp/use-xmpp";
import { OmemoStorageError, omemoErrorMessage } from "#/lib/omemo/errors";
import { bareJid } from "#/lib/xmpp/jid";
import { useXmppStore } from "#/providers/xmpp-provider";
import type { MessageAttachment } from "#/types/attachment";
import type { ChatMessage } from "#/types/chat";
import type {
	OmemoAccountStatus,
	OmemoDeviceInfo,
	OmemoMessageContext,
} from "#/types/omemo";

export interface OmemoSendOptions {
	/** Local display metadata for an encrypted attachment message. */
	attachments?: MessageAttachment[];
	/** Body shown locally when it differs from the encrypted plaintext. */
	localBody?: string;
}

export interface OmemoContextValue {
	status: OmemoAccountStatus;
	deviceId: number | null;
	fingerprint: string | null;
	error: string | null;
	setup(passphrase: string): Promise<boolean>;
	unlock(passphrase: string): Promise<boolean>;
	repair(): Promise<boolean>;
	reset(passphrase: string): Promise<boolean>;
	lock(): void;
	isEncryptionEnabled(jid: string): boolean;
	/** Whether encryption should be on for this chat, ignoring account state. */
	isEncryptionIntended(jid: string): boolean;
	setEncryptionEnabled(jid: string, enabled: boolean): void;
	sendMessage(
		jid: string,
		body: string,
		context?: OmemoMessageContext,
		options?: OmemoSendOptions,
	): Promise<{ message: ChatMessage | null; error?: string }>;
	sendUnencrypted(jid: string, body: string): Promise<ChatMessage | null>;
	listDevices(jid: string): Promise<OmemoDeviceInfo[]>;
	trustDevice(
		jid: string,
		deviceId: number,
		expectedFingerprint?: string,
	): Promise<void>;
}

const OmemoContext = createContext<OmemoContextValue | null>(null);

export function OmemoProvider({ children }: { children: ReactNode }) {
	const store = useXmppStore();
	const state = useXmppState();
	const { security } = useSettings();
	const accountJid = state.account?.bareJid ?? null;
	const session = useOmemoSession({
		store,
		accountJid,
		connectionStatus: state.connection.status,
		rememberUnlock: security.rememberOmemoUnlock,
		blindTrust: security.blindTrust,
	});
	const { accountRef, status, resetIdle } = session;
	const { preferences: encryptedJids, setPreference: setEncryptionEnabled } =
		useEncryptionPreferences(accountJid);

	useOmemoIncoming({ accountRef, store });

	const retryMessages = useOmemoRetryMessages({
		accountJid,
		accountRef,
		status,
		store,
	});

	const isEncryptionIntended = useCallback(
		(jid: string) => {
			const key = bareJid(jid);
			if (Object.hasOwn(encryptedJids, key)) {
				return encryptedJids[key] === "on";
			}
			return (
				security.defaultEncryption === "omemo" &&
				state.conversations[key]?.kind !== "group"
			);
		},
		[encryptedJids, security.defaultEncryption, state.conversations],
	);

	/** Encryption is only truly on when OMEMO is ready to encrypt. */
	const isEncryptionEnabled = useCallback(
		(jid: string) => status === "ready" && isEncryptionIntended(jid),
		[isEncryptionIntended, status],
	);

	const sendMessage = useCallback(
		async (
			jid: string,
			body: string,
			context?: OmemoMessageContext,
			options?: OmemoSendOptions,
		) => {
			const account = accountRef.current;
			const accountStatus = account?.status;
			if (!account || accountStatus !== "ready") {
				toast.error(
					accountStatus === "locked"
						? "Unlock OMEMO in Security settings to send encrypted messages."
						: "Set up OMEMO in Security settings to send encrypted messages.",
					{ id: "omemo-send" },
				);
				return { message: null };
			}
			if (!isEncryptionEnabled(jid)) {
				toast.error("Encryption is not enabled for this conversation.", {
					id: "omemo-send",
				});
				return { message: null };
			}
			try {
				const envelope = await account.encryptFor(jid, body, context);
				const message = await store.sendEncryptedMessage(
					jid,
					options?.localBody ?? body,
					envelope,
					{ ...context, attachments: options?.attachments },
				);
				if (!message || message.status === "failed") {
					toast.error("The encrypted message could not be sent.", {
						id: "omemo-send",
					});
					return { message: null, error: "send-failed" };
				}
				resetIdle();
				return { message };
			} catch (cause) {
				const code =
					typeof cause === "object" &&
					cause !== null &&
					"code" in cause &&
					typeof cause.code === "string"
						? cause.code
						: undefined;
				if (code === "no-recipients") {
					return { message: null, error: code };
				}
				toast.error(
					omemoErrorMessage(cause, "The encrypted message could not be sent."),
					{ id: "omemo-send" },
				);
				return { message: null, error: code };
			}
		},
		[accountRef, isEncryptionEnabled, resetIdle, store],
	);

	const sendUnencrypted = useCallback(
		async (jid: string, body: string) => {
			const message = await store.sendMessage(jid, body, undefined, {
				unencryptedFallback: true,
			});
			if (!message) {
				toast.error("The unencrypted message could not be sent.", {
					id: "omemo-send",
				});
			}
			return message;
		},
		[store],
	);

	const listDevices = useCallback(
		async (jid: string) => {
			const account = accountRef.current;
			if (!account || account.status !== "ready") {
				throw new OmemoStorageError("locked");
			}
			return account.listDevices(jid);
		},
		[accountRef],
	);

	const trustDevice = useCallback(
		async (
			jid: string,
			targetDeviceId: number,
			expectedFingerprint?: string,
		) => {
			const account = accountRef.current;
			if (!account || account.status !== "ready") {
				throw new OmemoStorageError("locked");
			}
			await account.trustDevice(jid, targetDeviceId, expectedFingerprint);
			await retryMessages();
			resetIdle();
		},
		[accountRef, resetIdle, retryMessages],
	);

	const value = useMemo<OmemoContextValue>(
		() => ({
			status,
			deviceId: session.deviceId,
			fingerprint: session.fingerprint,
			error: session.error,
			setup: session.setup,
			unlock: session.unlock,
			repair: session.repair,
			reset: session.reset,
			lock: session.lock,
			isEncryptionEnabled,
			isEncryptionIntended,
			setEncryptionEnabled,
			sendMessage,
			sendUnencrypted,
			listDevices,
			trustDevice,
		}),
		[
			status,
			session.deviceId,
			session.fingerprint,
			session.error,
			session.setup,
			session.unlock,
			session.repair,
			session.reset,
			session.lock,
			isEncryptionEnabled,
			isEncryptionIntended,
			setEncryptionEnabled,
			sendMessage,
			sendUnencrypted,
			listDevices,
			trustDevice,
		],
	);

	return (
		<OmemoContext.Provider value={value}>{children}</OmemoContext.Provider>
	);
}

export function useOmemo(): OmemoContextValue {
	const context = useContext(OmemoContext);
	if (!context) {
		throw new Error("useOmemo must be used inside OmemoProvider");
	}
	return context;
}
