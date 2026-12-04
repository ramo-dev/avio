import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import { useCallControls } from "#/hooks/use-call-controls";
import { useCallEnd } from "#/hooks/use-call-end";
import { useCallHistory } from "#/hooks/use-call-history";
import { useCallMedia } from "#/hooks/use-call-media";
import { useCallOutcome } from "#/hooks/use-call-outcome";
import { useCallSignaling } from "#/hooks/use-call-signaling";
import { useXmppActions, useXmppState } from "#/hooks/xmpp/use-xmpp";
import { callTargetJid } from "#/lib/call/target";
import { displayJidName } from "#/lib/xmpp/jid";
import type {
	CallKind,
	CallParticipant,
	CallSession,
	CallStatus,
} from "#/types/call";

export interface CallContextValue {
	call: CallSession | null;
	startCall(peerJid: string, peerName: string, kind: CallKind): void;
	startGroupCall(
		peerJid: string,
		peerName: string,
		kind: CallKind,
		participants: CallParticipant[],
	): void;
	previewIncoming(peerJid: string, peerName: string, kind?: CallKind): void;
	previewOutgoing(peerJid: string, peerName: string, kind?: CallKind): void;
	acceptCall(): void;
	declineCall(): void;
	endCall(): void;
	minimize(): void;
	expand(): void;
	toggleMute(): void;
	toggleCamera(): void;
	localStream: MediaStream | null;
	mediaError: string | null;
}

const CallContext = createContext<CallContextValue | null>(null);

function newId(): string {
	return globalThis.crypto?.randomUUID?.() ?? String(Date.now());
}

export function CallProvider({ children }: { children: ReactNode }) {
	const state = useXmppState();
	const actions = useXmppActions();
	const [call, setCall] = useState<CallSession | null>(null);
	const accountJid = state.account?.bareJid ?? null;
	const connectionStatus = state.connection.status;
	const record = useCallHistory(accountJid, connectionStatus, actions);

	const captureActive = Boolean(
		call &&
			(call.preview
				? call.status === "active"
				: call.direction === "outgoing" ||
					call.status === "connecting" ||
					call.status === "active"),
	);
	const media = useCallMedia({
		active: captureActive,
		kind: call?.kind ?? "audio",
		callId: call?.id ?? null,
	});

	const startedPeer = useCallback(
		(
			peerJid: string,
			peerName: string,
			kind: CallKind,
			status: CallStatus,
			direction: "incoming" | "outgoing",
			group = false,
			participants: CallParticipant[] = [],
			preview = false,
		) => {
			const roster =
				group || participants.length > 0
					? participants
					: [{ jid: peerJid, name: peerName }];
			setCall({
				id: newId(),
				peerJid,
				peerName,
				group,
				participants: roster,
				kind,
				direction,
				status,
				preview,
				muted: false,
				cameraOn: kind === "video",
				minimized: false,
				startedAt: null,
			});
		},
		[],
	);

	const startCall = useCallback(
		(peerJid: string, peerName: string, kind: CallKind) =>
			startedPeer(peerJid, peerName, kind, "ringing", "outgoing"),
		[startedPeer],
	);

	const startGroupCall = useCallback(
		(
			peerJid: string,
			peerName: string,
			kind: CallKind,
			participants: CallParticipant[],
		) =>
			startedPeer(
				peerJid,
				peerName,
				kind,
				"ringing",
				"outgoing",
				true,
				participants,
				true,
			),
		[startedPeer],
	);

	const previewIncoming = useCallback(
		(peerJid: string, peerName: string, kind: CallKind = "video") =>
			startedPeer(
				peerJid,
				peerName,
				kind,
				"incoming",
				"incoming",
				false,
				[],
				true,
			),
		[startedPeer],
	);

	const previewOutgoing = useCallback(
		(peerJid: string, peerName: string, kind: CallKind = "audio") =>
			startedPeer(
				peerJid,
				peerName,
				kind,
				"ringing",
				"outgoing",
				false,
				[],
				true,
			),
		[startedPeer],
	);

	const acceptCall = useCallback(() => {
		setCall((current) =>
			current
				? { ...current, status: "connecting", minimized: false }
				: current,
		);
	}, []);

	const resolvePeerName = useCallback(
		(jid: string) => {
			const contact = state.contacts[jid];
			const conversation = state.conversations[jid];
			return displayJidName(jid, contact?.name ?? conversation?.title);
		},
		[state.contacts, state.conversations],
	);

	const resolveCallTarget = useCallback(
		(jid: string) => callTargetJid(jid, state.presences[jid]),
		[state.presences],
	);

	const { finishRemote, startFailed } = useCallOutcome({
		call,
		setCall,
		connectionStatus,
		record,
	});

	const { endSignaling, declineSignaling } = useCallSignaling({
		call,
		setCall,
		localStream: media.localStream,
		actions,
		resolvePeerName,
		resolveCallTarget,
		onTerminated: finishRemote,
		onStartFailed: startFailed,
	});

	const { endCall, declineCall } = useCallEnd({
		call,
		setCall,
		record,
		endSignaling,
		declineSignaling,
	});

	const { minimize, expand, toggleMute, toggleCamera } = useCallControls({
		call,
		setCall,
		media,
	});

	// A real call cannot continue without local capture: stop the session so
	// the peer is not left ringing, record the failed row, and surface why.
	useEffect(() => {
		if (!call || call.preview || !media.mediaError) return;
		if (call.direction === "incoming") declineSignaling();
		else endSignaling();
		startFailed(call, media.mediaError);
	}, [call, media.mediaError, declineSignaling, endSignaling, startFailed]);

	// Layout preview: outgoing calls that are not wired to signaling still
	// progress through ringing → connecting → active so every state is visible.
	useEffect(() => {
		if (call?.preview !== true) return;
		if (call.direction !== "outgoing" || call.status !== "ringing") return;
		const timer = setTimeout(() => {
			setCall((current) =>
				current?.status === "ringing"
					? { ...current, status: "connecting" }
					: current,
			);
		}, 1500);
		return () => clearTimeout(timer);
	}, [call?.direction, call?.preview, call?.status]);

	useEffect(() => {
		if (call?.preview !== true || call.status !== "connecting") return;
		const timer = setTimeout(() => {
			setCall((current) =>
				current?.status === "connecting"
					? { ...current, status: "active", startedAt: Date.now() }
					: current,
			);
		}, 700);
		return () => clearTimeout(timer);
	}, [call?.preview, call?.status]);

	const value = useMemo(
		() => ({
			call,
			startCall,
			startGroupCall,
			previewIncoming,
			previewOutgoing,
			acceptCall,
			declineCall,
			endCall,
			minimize,
			expand,
			toggleMute,
			toggleCamera,
			localStream: media.localStream,
			mediaError: media.mediaError,
		}),
		[
			acceptCall,
			call,
			declineCall,
			endCall,
			expand,
			minimize,
			previewIncoming,
			previewOutgoing,
			startCall,
			startGroupCall,
			toggleCamera,
			toggleMute,
			media.localStream,
			media.mediaError,
		],
	);

	return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
}

export function useCall(): CallContextValue {
	const value = useContext(CallContext);
	if (!value) throw new Error("useCall must be used inside CallProvider");
	return value;
}
