import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef } from "react";
import { ConversationItem } from "#/components/chat/list/conversation-item/conversation-item";
import { useOmemo } from "#/providers/omemo-provider";
import type { ChatPreference, ConversationListItem } from "#/types/chat-ui";

const ESTIMATED_ROW = 76;

/**
 * Windowing for long conversation lists. Rows are measured individually so
 * grouped/two-line previews keep their natural height.
 */
export function VirtualConversationList({
	items,
	activeJid,
	onPreferenceChange,
	onMarkUnread,
	onDelete,
}: {
	items: ConversationListItem[];
	activeJid: string | null;
	onPreferenceChange: (jid: string, patch: Partial<ChatPreference>) => void;
	onMarkUnread: (jid: string) => void;
	onDelete: (jid: string) => void;
}) {
	const omemo = useOmemo();
	const scrollRef = useRef<HTMLDivElement>(null);
	const virtualizer = useVirtualizer({
		count: items.length,
		getScrollElement: () => scrollRef.current,
		estimateSize: () => ESTIMATED_ROW,
		overscan: 8,
	});

	function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
		const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
		if (!keys.includes(event.key)) return;

		const active = document.activeElement as HTMLElement | null;
		const indexAttr = active
			?.closest("[data-index]")
			?.getAttribute("data-index");
		const current = indexAttr ? Number(indexAttr) : -1;

		let next = current;
		if (event.key === "ArrowDown") {
			next = Math.min(items.length - 1, current + 1);
		}
		if (event.key === "ArrowUp") next = Math.max(0, current - 1);
		if (event.key === "Home") next = 0;
		if (event.key === "End") next = items.length - 1;
		if (current === -1) next = 0;

		virtualizer.scrollToIndex(next, { align: "auto" });
		requestAnimationFrame(() => {
			scrollRef.current
				?.querySelector<HTMLElement>(`[data-index="${next}"] [role="option"]`)
				?.focus();
		});
		event.preventDefault();
	}

	return (
		<div
			ref={scrollRef}
			className="min-h-0 flex-1 overflow-y-auto scrollbar-subtle"
		>
			<div
				role="listbox"
				aria-label="Conversations"
				className="relative p-3 md:p-2"
				style={{ height: virtualizer.getTotalSize() }}
				onKeyDown={handleKeyDown}
			>
				{virtualizer.getVirtualItems().map((row) => {
					const item = items[row.index];
					if (!item) return null;
					return (
						<div
							key={item.jid}
							data-index={row.index}
							ref={virtualizer.measureElement}
							className="absolute top-0 left-0 w-full py-0.5"
							style={{ transform: `translateY(${row.start}px)` }}
						>
							<ConversationItem
								item={item}
								selected={item.jid === activeJid}
								encrypted={
									item.kind === "direct" && omemo.isEncryptionEnabled(item.jid)
								}
								onPreferenceChange={(patch) =>
									onPreferenceChange(item.jid, patch)
								}
								onMarkUnread={() => onMarkUnread(item.jid)}
								onDelete={() => onDelete(item.jid)}
							/>
						</div>
					);
				})}
			</div>
		</div>
	);
}
