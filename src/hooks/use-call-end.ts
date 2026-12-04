import type { Dispatch, SetStateAction } from "react";
import { useCallback } from "react";
import type { CallEvent, CallSession } from "#/types/call";

export function useCallEnd({
	call,
	setCall,
	record,
	endSignaling,
	declineSignaling,
}: {
	call: CallSession | null;
	setCall: Dispatch<SetStateAction<CallSession | null>>;
	record: (session: CallSession, event: CallEvent) => void;
	endSignaling: () => void;
	declineSignaling: () => void;
}) {
	const endCall = useCallback(() => {
		if (!call) return;
		if (!call.preview) endSignaling();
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
	}, [call, endSignaling, record, setCall]);

	const declineCall = useCallback(() => {
		if (!call) return;
		if (!call.preview) declineSignaling();
		const durationSeconds = call.startedAt
			? Math.max(0, Math.round((Date.now() - call.startedAt) / 1000))
			: undefined;
		record(call, {
			direction: call.direction,
			status: "declined",
			durationSeconds,
		});
		setCall(null);
	}, [call, declineSignaling, record, setCall]);

	return { endCall, declineCall };
}
