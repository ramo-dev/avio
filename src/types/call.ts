export type CallKind = "audio" | "video";

export type CallDirection = "incoming" | "outgoing";

export type CallStatus = "incoming" | "ringing" | "connecting" | "active";

export type CallSignalEvent =
	| {
			type: "incoming";
			sid: string;
			peer: string;
			kind: CallKind;
			/** Tracks can arrive before the session-initiate finishes processing. */
			stream?: MediaStream | null;
	  }
	| {
			type: "accepted";
			sid: string;
			peer: string;
	  }
	| {
			type: "terminated";
			sid: string;
			peer: string;
			reason?: string;
	  }
	| {
			type: "remote-stream";
			sid: string;
			peer: string;
			stream: MediaStream | null;
	  };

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
	/** Local UI preview; never opens a Jingle session. */
	preview?: boolean;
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
