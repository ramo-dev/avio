import type { Agent } from "stanza";
import { bareJid } from "#/lib/xmpp/jid";
import type { CallSignalEvent } from "#/types/call";

interface MediaSessionLike {
	sid: string;
	peerID: string;
	includesAudio?: boolean;
	includesVideo?: boolean;
}

interface JingleManagerLike {
	on(
		event: "connectionState",
		handler: (session: MediaSessionLike, state: string) => void,
	): void;
	on(
		event: "peerTrackAdded",
		handler: (
			session: MediaSessionLike,
			track: MediaStreamTrack,
			stream?: MediaStream,
		) => void,
	): void;
	on(
		event: "peerTrackRemoved",
		handler: (session: MediaSessionLike, track: MediaStreamTrack) => void,
	): void;
}

export function attachJingleEvents(
	agent: Agent,
	emit: (event: CallSignalEvent) => void,
): void {
	const remoteStreams = new Map<string, MediaStream>();
	const jingle = agent.jingle as unknown as JingleManagerLike;

	agent.on("jingle:incoming", (session) => {
		const media = session as unknown as MediaSessionLike;
		if (
			media.includesAudio === undefined &&
			media.includesVideo === undefined
		) {
			return;
		}
		emit({
			type: "incoming",
			sid: session.sid,
			peer: bareJid(session.peerID),
			kind: media.includesVideo ? "video" : "audio",
			stream: remoteStreams.get(session.sid) ?? null,
		});
	});

	agent.on("jingle:accepted", (session) => {
		emit({
			type: "accepted",
			sid: session.sid,
			peer: bareJid(session.peerID),
		});
	});

	agent.on("jingle:terminated", (session, reason) => {
		remoteStreams.delete(session.sid);
		emit({
			type: "terminated",
			sid: session.sid,
			peer: bareJid(session.peerID),
			reason: reason?.condition,
		});
	});

	jingle.on("peerTrackAdded", (session, track) => {
		let stream = remoteStreams.get(session.sid);
		if (!stream) {
			stream = new MediaStream();
			remoteStreams.set(session.sid, stream);
		}
		if (!stream.getTracks().some((existing) => existing.id === track.id)) {
			stream.addTrack(track);
		}
		emit({
			type: "remote-stream",
			sid: session.sid,
			peer: bareJid(session.peerID),
			stream,
		});
	});

	jingle.on("peerTrackRemoved", (session, track) => {
		const stream = remoteStreams.get(session.sid);
		if (!stream) return;
		stream.removeTrack(track);
		emit({
			type: "remote-stream",
			sid: session.sid,
			peer: bareJid(session.peerID),
			stream: stream.getTracks().length > 0 ? stream : null,
		});
	});
}
