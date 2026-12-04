import type { Dispatch, SetStateAction } from "react";
import { useCallback, useEffect, useRef } from "react";
import type { CallSession } from "#/types/call";
import type { XmppStore } from "#/types/store";

interface SignalingSession {
	callId: string;
	sid: string;
	peer: string;
	role: "caller" | "callee";
	cancelled?: boolean;
	accepting?: boolean;
}

function newId(): string {
	return globalThis.crypto?.randomUUID?.() ?? String(Date.now());
}

export function useCallSignaling({
	call,
	setCall,
	localStream,
	actions,
	resolvePeerName,
	resolveCallTarget,
	onTerminated,
	onStartFailed,
}: {
	call: CallSession | null;
	setCall: Dispatch<SetStateAction<CallSession | null>>;
	localStream: MediaStream | null;
	actions: XmppStore;
	resolvePeerName: (jid: string) => string;
	resolveCallTarget: (jid: string) => string;
	onTerminated: (call: CallSession, reason?: string) => void;
	onStartFailed: (call: CallSession, error: unknown) => void;
}) {
	const callRef = useRef<CallSession | null>(call);
	const sessionRef = useRef<SignalingSession | null>(null);
	const resolvePeerNameRef = useRef(resolvePeerName);
	const resolveCallTargetRef = useRef(resolveCallTarget);
	const onTerminatedRef = useRef(onTerminated);
	const onStartFailedRef = useRef(onStartFailed);

	useEffect(() => {
		callRef.current = call;
	}, [call]);

	useEffect(() => {
		resolvePeerNameRef.current = resolvePeerName;
	}, [resolvePeerName]);

	useEffect(() => {
		resolveCallTargetRef.current = resolveCallTarget;
	}, [resolveCallTarget]);

	useEffect(() => {
		onTerminatedRef.current = onTerminated;
	}, [onTerminated]);

	useEffect(() => {
		onStartFailedRef.current = onStartFailed;
	}, [onStartFailed]);

	useEffect(
		() =>
			actions.subscribeCallEvents((event) => {
				const current = callRef.current;
				const session = sessionRef.current;

				if (event.type === "incoming") {
					if (current) {
						actions.declineJingleCall(event.sid);
						return;
					}
					const callId = newId();
					const peerName = resolvePeerNameRef.current(event.peer);
					const video = (event.stream?.getVideoTracks().length ?? 0) > 0;
					sessionRef.current = {
						callId,
						sid: event.sid,
						peer: event.peer,
						role: "callee",
					};
					setCall({
						id: callId,
						peerJid: event.peer,
						peerName,
						group: false,
						participants: [
							{
								jid: event.peer,
								name: peerName,
								stream: event.stream ?? null,
								cameraOn: video,
							},
						],
						kind: event.kind,
						direction: "incoming",
						status: "incoming",
						preview: false,
						muted: false,
						cameraOn: event.kind === "video",
						minimized: false,
						startedAt: null,
					});
					return;
				}

				if (!current || !session || session.callId !== current.id) {
					return;
				}
				if (session.sid && event.sid !== session.sid) return;
				if (!session.sid) {
					if (event.peer !== current.peerJid) return;
					session.sid = event.sid;
				}

				if (event.type === "accepted") {
					setCall((active) =>
						active && active.id === current.id
							? {
									...active,
									status: "active",
									startedAt: active.startedAt ?? Date.now(),
								}
							: active,
					);
					return;
				}

				if (event.type === "remote-stream") {
					setCall((active) => {
						if (!active || active.id !== current.id) return active;
						const video = (event.stream?.getVideoTracks().length ?? 0) > 0;
						return {
							...active,
							participants: active.participants.map((participant) =>
								participant.jid === event.peer
									? {
											...participant,
											stream: event.stream,
											cameraOn: video,
										}
									: participant,
							),
						};
					});
					return;
				}

				if (event.type === "terminated") {
					sessionRef.current = null;
					onTerminatedRef.current(current, event.reason);
				}
			}),
		[actions, setCall],
	);

	// Outgoing call: wait for local capture, then send session-initiate.
	useEffect(() => {
		if (!call || call.preview === true) return;
		if (call.group || call.direction !== "outgoing") return;
		if (call.status !== "ringing" || !localStream) return;
		if (sessionRef.current?.callId === call.id) return;

		const target = resolveCallTargetRef.current(call.peerJid);
		if (target === call.peerJid) {
			onStartFailedRef.current(call, new Error("Contact unavailable"));
			return;
		}

		const session: SignalingSession = {
			callId: call.id,
			sid: "",
			peer: target,
			role: "caller",
		};
		sessionRef.current = session;

		void actions
			.startJingleCall(target, localStream)
			.then((sid) => {
				if (session.cancelled) {
					actions.endJingleCall(sid);
					return;
				}
				if (sessionRef.current !== session) return;
				session.sid = sid;
			})
			.catch((error: unknown) => {
				if (sessionRef.current !== session) return;
				sessionRef.current = null;
				onStartFailedRef.current(call, error);
			});
	}, [actions, call, localStream]);

	// Incoming call: accept only after local capture is ready.
	useEffect(() => {
		if (!call || call.preview === true) return;
		if (call.direction !== "incoming" || call.status !== "connecting") return;
		const session = sessionRef.current;
		if (!session || session.callId !== call.id || !session.sid) return;
		if (!localStream || session.accepting) return;

		session.accepting = true;
		void actions
			.acceptJingleCall(session.sid, localStream)
			.then(() => {
				if (sessionRef.current !== session) return;
				setCall((active) =>
					active && active.id === call.id
						? {
								...active,
								status: "active",
								startedAt: active.startedAt ?? Date.now(),
							}
						: active,
				);
			})
			.catch((error: unknown) => {
				if (sessionRef.current !== session) return;
				actions.endJingleCall(session.sid);
				sessionRef.current = null;
				onStartFailedRef.current(call, error);
			});
	}, [actions, call, localStream, setCall]);

	const stop = useCallback(
		(reason: "decline" | "end") => {
			const session = sessionRef.current;
			sessionRef.current = null;
			if (!session) return;
			if (!session.sid) {
				session.cancelled = true;
				return;
			}
			if (reason === "decline") actions.declineJingleCall(session.sid);
			else actions.endJingleCall(session.sid);
		},
		[actions],
	);

	return {
		endSignaling: useCallback(() => stop("end"), [stop]),
		declineSignaling: useCallback(() => stop("decline"), [stop]),
	};
}
