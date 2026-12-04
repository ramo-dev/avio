import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import { useDefaultLayout, usePanelRef } from "react-resizable-panels";
import {
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
} from "#/components/ui/resizable";
import { useMediaQuery } from "#/hooks/use-media-query";
import { cn } from "#/lib/utils";

const PANEL_IDS = ["call-stage", "call-chat"];
const HORIZONTAL_GROUP = "avio-call-split";
const VERTICAL_GROUP = "avio-call-split-mobile";

export function CallWorkspace({
	stage,
	chat,
	chatOpen,
	onChatOpenChange,
}: {
	stage: ReactNode;
	chat: ReactNode;
	chatOpen: boolean;
	onChatOpenChange: (open: boolean) => void;
}) {
	const portrait = useMediaQuery("(max-width: 767px)");
	const groupId = portrait ? VERTICAL_GROUP : HORIZONTAL_GROUP;
	const { defaultLayout, onLayoutChanged } = useDefaultLayout({
		id: groupId,
		panelIds: PANEL_IDS,
		storage: typeof window === "undefined" ? undefined : window.localStorage,
		onlySaveAfterUserInteractions: true,
	});
	const chatPanelRef = usePanelRef();
	const lastSizeRef = useRef({ horizontal: 28, vertical: 45 });

	useLayoutEffect(() => {
		const saved = defaultLayout?.["call-chat"];
		if (!saved || saved <= 0) return;
		if (portrait) lastSizeRef.current.vertical = saved;
		else lastSizeRef.current.horizontal = saved;
	}, [defaultLayout, portrait]);

	useLayoutEffect(() => {
		const panel = chatPanelRef.current;
		if (!panel) return;
		if (chatOpen) {
			const size = portrait
				? lastSizeRef.current.vertical
				: lastSizeRef.current.horizontal;
			panel.resize(`${size}%`);
		} else {
			panel.collapse();
		}
	}, [chatOpen, chatPanelRef, portrait]);

	const chatSize = portrait ? "45%" : "28%";
	const chatMin = portrait ? "30%" : "20%";
	const chatMax = portrait ? "70%" : "50%";

	return (
		<ResizablePanelGroup
			key={groupId}
			id={groupId}
			orientation={portrait ? "vertical" : "horizontal"}
			defaultLayout={defaultLayout}
			onLayoutChanged={onLayoutChanged}
			className="min-h-0 min-w-0 flex-1"
		>
			<ResizablePanel
				id="call-stage"
				minSize={portrait ? "30%" : "50%"}
				className="min-h-0 min-w-0 overflow-hidden"
			>
				{stage}
			</ResizablePanel>

			<ResizableHandle
				withHandle
				className={cn(
					"transition-opacity duration-150",
					chatOpen ? "opacity-100" : "pointer-events-none opacity-0",
				)}
			/>

			<ResizablePanel
				id="call-chat"
				panelRef={chatPanelRef}
				collapsible
				collapsedSize="0%"
				defaultSize={chatSize}
				minSize={chatMin}
				maxSize={chatMax}
				onResize={(size) => {
					if (size.asPercentage < 1) {
						if (chatOpen) onChatOpenChange(false);
						return;
					}
					if (portrait) lastSizeRef.current.vertical = size.asPercentage;
					else lastSizeRef.current.horizontal = size.asPercentage;
				}}
				className="min-h-0 min-w-0 overflow-hidden"
			>
				{chat}
			</ResizablePanel>
		</ResizablePanelGroup>
	);
}
