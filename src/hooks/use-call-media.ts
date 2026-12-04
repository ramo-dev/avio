import { useEffect, useRef, useState } from "react";
import type { CallKind } from "#/types/call";

export interface CallMedia {
	localStream: MediaStream | null;
	mediaError: string | null;
	setAudioEnabled(enabled: boolean): void;
	setVideoEnabled(enabled: boolean): void;
	stop(): void;
}

function mediaErrorMessage(error: unknown): string {
	const name = error instanceof DOMException ? error.name : "";
	if (name === "NotAllowedError") {
		return "Camera or microphone access was denied.";
	}
	if (name === "NotFoundError") {
		return "No camera or microphone was found.";
	}
	return "Could not start the camera or microphone.";
}

function stopTracks(stream: MediaStream | null) {
	if (!stream) return;
	for (const track of stream.getTracks()) track.stop();
}

/** Owns the local capture stream for the active call. */
export function useCallMedia({
	active,
	kind,
	callId,
}: {
	active: boolean;
	kind: CallKind;
	callId: string | null;
}): CallMedia {
	const [localStream, setLocalStream] = useState<MediaStream | null>(null);
	const [mediaError, setMediaError] = useState<string | null>(null);
	const streamRef = useRef<MediaStream | null>(null);

	useEffect(() => {
		if (!active || !callId) return;
		let cancelled = false;

		async function start() {
			try {
				const stream = await navigator.mediaDevices.getUserMedia({
					audio: true,
					video: kind === "video",
				});
				if (cancelled) {
					stopTracks(stream);
					return;
				}
				stopTracks(streamRef.current);
				streamRef.current = stream;
				setLocalStream(stream);
				setMediaError(null);
			} catch (error) {
				if (!cancelled) setMediaError(mediaErrorMessage(error));
			}
		}
		void start();

		return () => {
			cancelled = true;
			stopTracks(streamRef.current);
			streamRef.current = null;
			setLocalStream(null);
		};
	}, [active, callId, kind]);

	function setAudioEnabled(enabled: boolean) {
		for (const track of streamRef.current?.getAudioTracks() ?? []) {
			track.enabled = enabled;
		}
	}

	function setVideoEnabled(enabled: boolean) {
		for (const track of streamRef.current?.getVideoTracks() ?? []) {
			track.enabled = enabled;
		}
	}

	function stop() {
		stopTracks(streamRef.current);
		streamRef.current = null;
		setLocalStream(null);
	}

	return { localStream, mediaError, setAudioEnabled, setVideoEnabled, stop };
}
