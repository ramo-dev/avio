import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { CallMiniBar } from "#/components/call/call-mini-bar/call-mini-bar";
import { CallOverlay } from "#/components/call/call-overlay/call-overlay";
import { IconRail } from "#/components/layout/icon-rail/icon-rail";
import { RightSidebarCard } from "#/components/layout/right-sidebar/right-sidebar-card/right-sidebar-card";
import { RightSidebarDrawer } from "#/components/layout/right-sidebar/right-sidebar-drawer/right-sidebar-drawer";
import { SettingsHost } from "#/components/settings/settings-host/settings-host";
import { useDeepLinks } from "#/hooks/use-deep-links";
import { useMediaQuery } from "#/hooks/use-media-query";
import { CallProvider } from "#/providers/call-provider";
import {
	RightSidebarProvider,
	useRightSidebar,
} from "#/providers/right-sidebar-provider";
import { SettingsProvider } from "#/providers/settings-provider";

export function ChatShell({
	children,
	showRail = true,
}: {
	children: React.ReactNode;
	showRail?: boolean;
}) {
	useDeepLinks();
	return (
		<SettingsProvider>
			<CallProvider>
				<RightSidebarProvider>
					<ChatShellFrame showRail={showRail}>{children}</ChatShellFrame>
					<SettingsHost />
				</RightSidebarProvider>
			</CallProvider>
		</SettingsProvider>
	);
}

function ChatShellFrame({
	children,
	showRail,
}: {
	children: React.ReactNode;
	showRail: boolean;
}) {
	const { close } = useRightSidebar();
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});
	const desktopSidebar = useMediaQuery("(min-width: 1024px)");
	// The panel is URL-backed, so the first render may be a refresh restoring a
	// panel. Close only when the pathname actually changes (conversation switch).
	const previousPathname = useRef<string | null>(null);

	useEffect(() => {
		if (previousPathname.current === null) {
			previousPathname.current = pathname;
			return;
		}
		if (previousPathname.current !== pathname) {
			close();
		}
		previousPathname.current = pathname;
	}, [close, pathname]);

	return (
		<div className="h-dvh w-full overflow-hidden bg-accent/20">
			<div className="mx-auto flex h-full w-full max-w-[1600px] overflow-hidden">
				<div className="flex min-w-0 flex-1 overflow-hidden bg-card">
					{showRail && <IconRail onAction={close} />}
					<div className="flex min-w-0 flex-1 overflow-hidden">{children}</div>
				</div>
				{desktopSidebar ? <RightSidebarCard /> : null}
			</div>
			{!desktopSidebar ? <RightSidebarDrawer /> : null}
			<CallOverlay />
			<CallMiniBar />
		</div>
	);
}
