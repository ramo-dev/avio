import type { Dispatch, SetStateAction } from "react";
import { useCallback } from "react";
import { toast } from "react-hot-toast";
import type { CallMedia } from "#/hooks/use-call-media";
import type { CallSession } from "#/types/call";

export function useCallControls({
	call,
	setCall,
	media,
}: {
	call: CallSession | null;
	setCall: Dispatch<SetStateAction<CallSession | null>>;
	media: CallMedia;
}) {
	const minimize = useCallback(() => {
		setCall((current) => (current ? { ...current, minimized: true } : current));
	}, [setCall]);

	const expand = useCallback(() => {
		setCall((current) =>
			current ? { ...current, minimized: false } : current,
		);
	}, [setCall]);

	const toggleMute = useCallback(() => {
		if (!call) return;
		media.setAudioEnabled(call.muted);
		setCall({ ...call, muted: !call.muted });
	}, [call, media, setCall]);

	const toggleCamera = useCallback(() => {
		if (!call) return;
		if (!call.preview && !call.cameraOn && call.kind === "audio") {
			toast("Start a video call to turn on the camera.");
			return;
		}
		const cameraOn = !call.cameraOn;
		media.setVideoEnabled(cameraOn);
		setCall({
			...call,
			cameraOn,
			kind: cameraOn ? "video" : call.kind,
		});
	}, [call, media, setCall]);

	return { minimize, expand, toggleMute, toggleCamera };
}
