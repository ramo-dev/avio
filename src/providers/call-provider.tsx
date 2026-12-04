import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import { useCallMedia } from "#/hooks/use-call-media";
import { useXmppActions, useXmppState } from "#/hooks/xmpp/use-xmpp";
import { callHistoryMessages } from "#/lib/call/history";
import { appendCallHistory, loadCallHistory } from "#/lib/storage/call-history";
import type {
	CallEvent,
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
	const media = useCallMedia({
		active: call?.status === "active",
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
			),
		[startedPeer],
	);

	const previewIncoming = useCallback(
		(peerJid: string, peerName: string, kind: CallKind = "video") =>
			startedPeer(peerJid, peerName, kind, "incoming", "incoming"),
		[startedPeer],
	);

	const acceptCall = useCallback(() => {
		setCall((current) =>
			current
				? { ...current, status: "connecting", minimized: false }
				: current,
		);
	}, []);

	const record = useCallback(
		(session: CallSession, callEvent: CallEvent) => {
			const account = state.account?.bareJid;
			if (!account) return;
			const outgoing = session.direction === "outgoing";
			const id = newId();
			const timestamp = Date.now();
			actions.addMessage({
				id,
				conversationJid: session.peerJid,
				from: outgoing ? account : session.peerJid,
				to: outgoing ? session.peerJid : account,
				body: "",
				timestamp,
				direction: session.direction,
				status: "delivered",
				call: callEvent,
			});
			appendCallHistory(account, {
				id,
				conversationJid: session.peerJid,
				timestamp,
				event: callEvent,
				group: session.group,
			});
		},
		[actions, state.account?.bareJid],
	);

	const accountJid = state.account?.bareJid ?? null;
	const connectionStatus = state.connection.status;
	useEffect(() => {
		if (!accountJid || connectionStatus !== "connected") return;
		const entries = loadCallHistory(accountJid);
		if (entries.length === 0) return;
		actions.addHistory(callHistoryMessages(accountJid, entries));
	}, [accountJid, actions, connectionStatus]);

	const finish = useCallback(
		(status: CallEvent["status"]) => {
			if (!call) return;
			const durationSeconds = call.startedAt
				? Math.max(0, Math.round((Date.now() - call.startedAt) / 1000))
				: undefined;
			record(call, { direction: call.direction, status, durationSeconds });
			setCall(null);
		},
		[call, record],
	);

	const endCall = useCallback(() => {
		if (!call) return;
		const answered = call.status === "active" || call.startedAt !== null;
		const durationSeconds = call.startedAt
			? Math.max(0, Math.round((Date.now() - call.startedAt) / 1000))
			: undefined;
		record(call, {
			direction: call.direction,
			status: answered ? "ended" : "missed",
			durationSeconds,
		});
		setCall(null);
	}, [call, record]);

	const declineCall = useCallback(() => finish("declined"), [finish]);

	const minimize = useCallback(() => {
		setCall((current) => (current ? { ...current, minimized: true } : current));
	}, []);

	const expand = useCallback(() => {
		setCall((current) =>
			current ? { ...current, minimized: false } : current,
		);
	}, []);

	const toggleMute = useCallback(() => {
		if (!call) return;
		media.setAudioEnabled(call.muted);
		setCall({ ...call, muted: !call.muted });
	}, [call, media]);

	const toggleCamera = useCallback(() => {
		if (!call) return;
		const cameraOn = !call.cameraOn;
		media.setVideoEnabled(cameraOn);
		setCall({
			...call,
			cameraOn,
			kind: cameraOn ? "video" : call.kind,
		});
	}, [call, media]);

	// Layout preview: outgoing calls that are not wired to signaling still
	// progress through ringing → connecting → active so every state is visible.
	useEffect(() => {
		if (call?.direction !== "outgoing" || call.status !== "ringing") return;
		const timer = setTimeout(() => {
			setCall((current) =>
				current?.status === "ringing"
					? { ...current, status: "connecting" }
					: current,
			);
		}, 1500);
		return () => clearTimeout(timer);
	}, [call?.direction, call?.status]);

	useEffect(() => {
		if (call?.status !== "connecting") return;
		const timer = setTimeout(() => {
			setCall((current) =>
				current?.status === "connecting"
					? { ...current, status: "active", startedAt: Date.now() }
					: current,
			);
		}, 700);
		return () => clearTimeout(timer);
	}, [call?.status]);

	const value = useMemo(
		() => ({
			call,
			startCall,
			startGroupCall,
			previewIncoming,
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
