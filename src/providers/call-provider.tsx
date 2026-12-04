import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import { useXmppActions, useXmppState } from "#/hooks/xmpp/use-xmpp";
import type {
	CallEvent,
	CallKind,
	CallSession,
	CallStatus,
} from "#/types/call";

export interface CallContextValue {
	call: CallSession | null;
	startCall(peerJid: string, peerName: string, kind: CallKind): void;
	previewIncoming(peerJid: string, peerName: string, kind?: CallKind): void;
	acceptCall(): void;
	declineCall(): void;
	endCall(): void;
	minimize(): void;
	expand(): void;
	toggleMute(): void;
	toggleCamera(): void;
}

const CallContext = createContext<CallContextValue | null>(null);

function newId(): string {
	return globalThis.crypto?.randomUUID?.() ?? String(Date.now());
}

export function CallProvider({ children }: { children: ReactNode }) {
	const state = useXmppState();
	const actions = useXmppActions();
	const [call, setCall] = useState<CallSession | null>(null);

	const startedPeer = useCallback(
		(
			peerJid: string,
			peerName: string,
			kind: CallKind,
			status: CallStatus,
			direction: "incoming" | "outgoing",
		) => {
			setCall({
				id: newId(),
				peerJid,
				peerName,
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
		(session: CallSession, event: CallEvent) => {
			const account = state.account?.bareJid;
			if (!account) return;
			const outgoing = session.direction === "outgoing";
			actions.addMessage({
				id: newId(),
				conversationJid: session.peerJid,
				from: outgoing ? account : session.peerJid,
				to: outgoing ? session.peerJid : account,
				body: "",
				timestamp: Date.now(),
				direction: session.direction,
				status: "delivered",
				call: event,
			});
		},
		[actions, state.account?.bareJid],
	);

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
		setCall((current) =>
			current ? { ...current, muted: !current.muted } : current,
		);
	}, []);

	const toggleCamera = useCallback(() => {
		setCall((current) =>
			current ? { ...current, cameraOn: !current.cameraOn } : current,
		);
	}, []);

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
			previewIncoming,
			acceptCall,
			declineCall,
			endCall,
			minimize,
			expand,
			toggleMute,
			toggleCamera,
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
			toggleCamera,
			toggleMute,
		],
	);

	return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
}

export function useCall(): CallContextValue {
	const value = useContext(CallContext);
	if (!value) throw new Error("useCall must be used inside CallProvider");
	return value;
}
