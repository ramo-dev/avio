import { useEffect, useRef, useState } from "react";
import { Button } from "#/components/ui/button";

type State =
	| { status: "idle" }
	| { status: "checking" }
	| { status: "live"; stream: MediaStream }
	| { status: "error"; message: string };

export function MediaCheck() {
	const [state, setState] = useState<State>({ status: "idle" });
	const videoRef = useRef<HTMLVideoElement>(null);

	useEffect(() => {
		if (state.status === "live" && videoRef.current) {
			videoRef.current.srcObject = state.stream;
		}
	}, [state]);

	useEffect(
		() => () => {
			if (state.status === "live") {
				for (const track of state.stream.getTracks()) track.stop();
			}
		},
		[state],
	);

	async function start() {
		setState({ status: "checking" });
		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				audio: true,
				video: true,
			});
			setState({ status: "live", stream });
		} catch (error) {
			const name = error instanceof DOMException ? error.name : "";
			setState({
				status: "error",
				message:
					name === "NotAllowedError"
						? "Camera or microphone permission was denied."
						: name === "NotFoundError"
							? "No camera or microphone was found."
							: "This webview could not open the camera and microphone.",
			});
		}
	}

	function stop() {
		if (state.status === "live") {
			for (const track of state.stream.getTracks()) track.stop();
		}
		setState({ status: "idle" });
	}

	return (
		<div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
			<div>
				<p className="text-sm font-medium">Camera and microphone</p>
				<p className="text-xs leading-relaxed text-muted-foreground">
					Checks whether this shell can capture media before call signaling is
					built.
				</p>
			</div>
			{state.status === "live" && (
				<video
					ref={videoRef}
					muted
					autoPlay
					playsInline
					className="aspect-video w-full max-w-sm rounded-lg bg-black object-cover"
				/>
			)}
			{state.status === "error" && (
				<p className="text-xs text-destructive">{state.message}</p>
			)}
			<div className="flex gap-2">
				{state.status === "live" ? (
					<Button type="button" size="sm" variant="outline" onClick={stop}>
						Stop test
					</Button>
				) : (
					<Button
						type="button"
						size="sm"
						variant="outline"
						disabled={state.status === "checking"}
						onClick={() => void start()}
					>
						{state.status === "checking" ? "Opening devices…" : "Test devices"}
					</Button>
				)}
			</div>
		</div>
	);
}
