import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import type { CallKind, CallSession } from "#/types/call";

export interface CallContextValue {
	call: CallSession | null;
	startCall(peerJid: string, peerName: string, kind: CallKind): void;
	endCall(): void;
	toggleMute(): void;
	toggleCamera(): void;
}

const CallContext = createContext<CallContextValue | null>(null);

export function CallProvider({ children }: { children: ReactNode }) {
	const [call, setCall] = useState<CallSession | null>(null);

	const startCall = useCallback(
		(peerJid: string, peerName: string, kind: CallKind) => {
			setCall({
				id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
				peerJid,
				peerName,
				kind,
				status: "ringing",
				muted: false,
				cameraOn: kind === "video",
				startedAt: null,
			});
		},
		[],
	);

	const endCall = useCallback(() => {
		setCall(null);
	}, []);

	const toggleMute = useCallback(() => {
		setCall((current) =>
			current ? { ...current, muted: !current.muted } : current,
		);
	}, []);

	const toggleCamera = useCallback(() => {
		setCall((current) =>
			current ? { ...current, cameraOn: !current.cameraOn } : current,
		);
	}, []);

	const value = useMemo(
		() => ({ call, startCall, endCall, toggleMute, toggleCamera }),
		[call, endCall, startCall, toggleCamera, toggleMute],
	);

	return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
}

export function useCall(): CallContextValue {
	const value = useContext(CallContext);
	if (!value) throw new Error("useCall must be used inside CallProvider");
	return value;
}
