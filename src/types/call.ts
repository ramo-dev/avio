export type CallKind = "audio" | "video";

export type CallStatus = "ringing" | "connecting" | "active" | "ended";

export interface CallSession {
	id: string;
	peerJid: string;
	peerName: string;
	kind: CallKind;
	status: CallStatus;
	muted: boolean;
	cameraOn: boolean;
	startedAt: number | null;
}
