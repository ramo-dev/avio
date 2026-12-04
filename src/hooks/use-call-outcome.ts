import type { Dispatch, SetStateAction } from "react";
import { useCallback, useEffect } from "react";
import { toast } from "react-hot-toast";
import type { CallEvent, CallSession } from "#/types/call";
import type { ConnectionStatus } from "#/types/xmpp";

export function useCallOutcome({
	call,
	setCall,
	connectionStatus,
	record,
}: {
	call: CallSession | null;
	setCall: Dispatch<SetStateAction<CallSession | null>>;
	connectionStatus: ConnectionStatus;
	record: (session: CallSession, event: CallEvent) => void;
}) {
	const finishRemote = useCallback(
		(session: CallSession, reason?: string) => {
			const durationSeconds = session.startedAt
				? Math.max(0, Math.round((Date.now() - session.startedAt) / 1000))
				: undefined;
			let status: CallEvent["status"] = "ended";
			if (session.status !== "active" && session.startedAt === null) {
				if (reason?.includes("fail")) status = "failed";
				else if (reason === "decline") status = "declined";
				else status = "missed";
			}
			record(session, {
				direction: session.direction,
				status,
				durationSeconds,
			});
			setCall(null);
		},
		[record, setCall],
	);

	const startFailed = useCallback(
		(session: CallSession, message = "The call could not be started.") => {
			record(session, {
				direction: session.direction,
				status: "failed",
			});
			setCall(null);
			toast.error(message);
		},
		[record, setCall],
	);

	useEffect(() => {
		if (!call || call.preview) return;
		if (connectionStatus !== "disconnected" && connectionStatus !== "error") {
			return;
		}
		const durationSeconds = call.startedAt
			? Math.max(0, Math.round((Date.now() - call.startedAt) / 1000))
			: undefined;
		record(call, {
			direction: call.direction,
			status: call.status === "active" ? "ended" : "failed",
			durationSeconds,
		});
		setCall(null);
	}, [call, connectionStatus, record, setCall]);

	return { finishRemote, startFailed };
}
