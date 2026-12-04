const env = import.meta.env as Record<string, string | undefined>;

const turnUrl = env.VITE_TURN_URL;
const turnUsername = env.VITE_TURN_USERNAME;
const turnCredential = env.VITE_TURN_CREDENTIAL;
const stunUrl = env.VITE_STUN_URL;

/** ICE servers are deployment configuration, not hardcoded credentials. */
export const callIceServers: RTCIceServer[] = [
	...(stunUrl ? [{ urls: stunUrl }] : []),
	...(turnUrl && turnUsername && turnCredential
		? [{ urls: turnUrl, username: turnUsername, credential: turnCredential }]
		: []),
];

export const callIceTransportPolicy: RTCIceTransportPolicy =
	env.VITE_TURN_RELAY === "1" ? "relay" : "all";

export const callJingleConfig = {
	hasRTCPeerConnection: true,
	advertiseAudio: true,
	advertiseVideo: true,
	advertiseFileTransfer: false,
	iceServers: callIceServers,
	iceTransportPolicy: callIceTransportPolicy,
	trickleIce: true,
};
