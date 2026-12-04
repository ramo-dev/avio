import { Logo } from "#/assets/logo/Logo";
import { UserAvatar } from "#/components/common/user-avatar/user-avatar";
import type { CallSession } from "#/types/call";

function statusLabel(call: CallSession): string {
	if (call.status === "incoming") {
		return `Incoming ${call.kind} call`;
	}
	if (call.status === "connecting") return "Connecting…";
	return "Calling…";
}

export function CallWaiting({ call }: { call: CallSession }) {
	return (
		<section className="flex h-full flex-col items-center justify-center px-6 text-center">
			<div className="relative grid size-44 place-items-center">
				<div
					aria-hidden
					className="call-logo absolute inset-0 grid place-items-center"
				>
					<Logo className="size-44" />
				</div>
				<span
					aria-hidden
					className="call-ring absolute inset-4 rounded-full border border-white/20"
				/>
				<div className="relative z-10">
					<UserAvatar
						jid={call.peerJid}
						name={call.peerName}
						size="lg"
						className="size-24! border-0 bg-white/[0.08] text-base text-white/60"
					/>
				</div>
			</div>

			<h1 className="mt-8 text-3xl font-semibold tracking-tight">
				{call.peerName}
			</h1>
			<p className="mt-1.5 text-lg text-white/50">{statusLabel(call)}</p>

			<span className="app-splash-bar call-loading-bar mt-6" aria-hidden />
		</section>
	);
}
