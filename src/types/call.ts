export type CallKind = "audio" | "video";

export type CallDirection = "incoming" | "outgoing";

export type CallStatus = "incoming" | "ringing" | "connecting" | "active";

export interface CallSession {
	id: string;
	peerJid: string;
	peerName: string;
	kind: CallKind;
	direction: CallDirection;
	status: CallStatus;
	muted: boolean;
	cameraOn: boolean;
	minimized: boolean;
	startedAt: number | null;
}

export type CallEventStatus =
	| "active"
	| "ended"
	| "missed"
	| "failed"
	| "declined";

/** Timeline entry recorded when a call finishes or is missed. */
export interface CallEvent {
	direction: CallDirection;
	status: CallEventStatus;
	durationSeconds?: number;
}
