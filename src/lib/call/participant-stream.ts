import type { CallParticipant } from "#/types/call";

export function isSelfParticipant(
	participant: CallParticipant,
	selfJid: string,
): boolean {
	return participant.jid === selfJid;
}

/** Local capture is owned by the call, remote tracks come with the participant. */
export function participantStream(
	participant: CallParticipant,
	selfJid: string,
	localStream: MediaStream | null,
): MediaStream | null {
	return isSelfParticipant(participant, selfJid)
		? localStream
		: (participant.stream ?? null);
}
