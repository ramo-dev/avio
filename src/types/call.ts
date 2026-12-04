export type CallKind = "audio" | "video";

export type CallDirection = "incoming" | "outgoing";

export type CallStatus = "incoming" | "ringing" | "connecting" | "active";

export interface CallParticipant {
	jid: string;
	name: string;
	muted?: boolean;
	cameraOn?: boolean;
	speaking?: boolean;
	/** Remote feed once signaling supplies one. */
	stream?: MediaStream | null;
}

export interface CallSession {
	id: string;
	peerJid: string;
	peerName: string;
	/** Group calls render a participant grid instead of a single avatar. */
	group: boolean;
	participants: CallParticipant[];
	kind: CallKind;
	direction: CallDirection;
	status: CallStatus;
	muted: boolean;
	cameraOn: boolean;
	minimized: boolean;
	startedAt: number | null;
}

export interface CallHistoryEntry {
	id: string;
	conversationJid: string;
	timestamp: number;
	event: CallEvent;
	/** Keeps restored group calls out of direct conversations. */
	group?: boolean;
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
