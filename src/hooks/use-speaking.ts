import { useEffect, useRef, useState } from "react";

const THRESHOLD = 0.01;
const SILENCE_HOLD_MS = 700;
const SAMPLE_INTERVAL_MS = 100;

let sharedContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
	if (typeof window === "undefined") return null;
	if (sharedContext) return sharedContext;
	const AudioContextClass =
		window.AudioContext ??
		(
			window as unknown as {
				webkitAudioContext?: typeof AudioContext;
			}
		).webkitAudioContext;
	if (!AudioContextClass) return null;
	sharedContext = new AudioContextClass();
	return sharedContext;
}

/**
 * Reports whether a media stream currently carries speech. The analyser is
 * tapped off a shared AudioContext and never connected to the destination, so
 * the same stream can still be played by a video element without echo.
 */
export function useSpeaking(
	stream: MediaStream | null,
	{
		muted = false,
		enabled = true,
	}: { muted?: boolean; enabled?: boolean } = {},
) {
	const [speaking, setSpeaking] = useState(false);
	const lastLoudAtRef = useRef(0);

	useEffect(() => {
		if (!enabled || muted || !stream || stream.getAudioTracks().length === 0) {
			setSpeaking(false);
			return;
		}

		const context = getAudioContext();
		if (!context) return;

		const analyser = context.createAnalyser();
		analyser.fftSize = 512;
		analyser.smoothingTimeConstant = 0.45;
		const source = context.createMediaStreamSource(stream);
		source.connect(analyser);
		const samples = new Uint8Array(analyser.fftSize);

		void context.resume().catch(() => {});

		const interval = window.setInterval(() => {
			analyser.getByteTimeDomainData(samples);
			let sum = 0;
			for (let index = 0; index < samples.length; index += 1) {
				const value = (samples[index] - 128) / 128;
				sum += value * value;
			}
			const rms = Math.sqrt(sum / samples.length);
			const now = performance.now();
			if (rms > THRESHOLD) lastLoudAtRef.current = now;
			setSpeaking(now - lastLoudAtRef.current < SILENCE_HOLD_MS);
		}, SAMPLE_INTERVAL_MS);

		return () => {
			window.clearInterval(interval);
			source.disconnect();
			analyser.disconnect();
		};
	}, [enabled, muted, stream]);

	return enabled && !muted && speaking;
}
