import type { Agent } from "stanza";
import { attachJingleEvents } from "#/lib/xmpp/jingle-events";
import type { CallSignalEvent } from "#/types/call";

interface MediaSessionHandle {
	addTrack: (track: MediaStreamTrack, stream: MediaStream) => Promise<void>;
	accept: () => Promise<void>;
	decline: () => void;
	end: () => void;
}

export function createJingleClient(getClient: () => Agent | null) {
	const listeners = new Set<(event: CallSignalEvent) => void>();

	function emit(event: CallSignalEvent) {
		for (const listener of listeners) listener(event);
	}

	function attach(agent: Agent) {
		attachJingleEvents(agent, emit);
	}

	async function start(to: string, stream: MediaStream): Promise<string> {
		const agent = getClient();
		if (!agent?.jingle) throw new Error("Jingle is not available.");
		const session = agent.jingle.createMediaSession(to, undefined, stream);
		void session.start();
		return session.sid;
	}

	function mediaSession(sid: string): MediaSessionHandle | undefined {
		return getClient()?.jingle?.sessions[sid] as MediaSessionHandle | undefined;
	}

	async function accept(sid: string, stream: MediaStream) {
		const session = mediaSession(sid);
		if (!session) throw new Error("Call session is no longer available.");
		await Promise.all(
			stream.getTracks().map((track) => session.addTrack(track, stream)),
		);
		await session.accept();
	}

	function decline(sid: string) {
		mediaSession(sid)?.decline();
	}

	function end(sid: string) {
		mediaSession(sid)?.end();
	}

	function subscribe(listener: (event: CallSignalEvent) => void) {
		listeners.add(listener);
		return () => listeners.delete(listener);
	}

	return {
		attach,
		startJingleCall: start,
		acceptJingleCall: accept,
		declineJingleCall: decline,
		endJingleCall: end,
		subscribeCallEvents: subscribe,
	};
}
