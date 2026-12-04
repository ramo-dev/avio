import { GroupStage } from "#/components/call/call-stage/group-stage";
import { SoloVideoStage } from "#/components/call/call-stage/solo-video-stage";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import type { CallSession } from "#/types/call";

export function CallStage({
	call,
	localStream,
}: {
	call: CallSession;
	localStream: MediaStream | null;
}) {
	if (call.group) {
		return <GroupStage call={call} localStream={localStream} />;
	}

	if (call.kind === "video") {
		return <SoloVideoStage call={call} localStream={localStream} />;
	}

	return (
		<section className="flex h-full flex-col items-center justify-center px-6 text-center">
			<UserAvatar
				jid={call.peerJid}
				name={call.peerName}
				size="lg"
				className="size-36! border-0 bg-white/[0.07] text-base text-white/55"
			/>
			<h1 className="mt-9 text-3xl font-semibold tracking-tight">
				{call.peerName}
			</h1>
			<p className="mt-1.5 text-lg text-white/55">Audio call</p>
		</section>
	);
}
