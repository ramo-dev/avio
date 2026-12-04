import { useMemo, useState } from "react";
import { ConversationList } from "#/components/chat/list/conversation-list/conversation-list";
import {
	demoItems,
	singleItem,
	thousandItems,
	worstItems,
} from "#/lib/dev/chat-ui-fixtures";
import { cn } from "#/lib/utils";
import { OmemoProvider } from "#/providers/omemo-provider";
import type { ChatPreference, ConversationListItem } from "#/types/chat-ui";

type Mode = "demo" | "worst" | "one" | "empty" | "thousand";

const MODES: { value: Mode; label: string }[] = [
	{ value: "demo", label: "Demo" },
	{ value: "worst", label: "Worst" },
	{ value: "one", label: "One" },
	{ value: "empty", label: "Empty" },
	{ value: "thousand", label: "1,000" },
];

function fixtureFor(mode: Mode): ConversationListItem[] {
	switch (mode) {
		case "demo":
			return demoItems;
		case "worst":
			return worstItems;
		case "one":
			return singleItem;
		case "empty":
			return [];
		case "thousand":
			return thousandItems;
	}
}

function initialMode(): Mode {
	if (typeof window === "undefined") return "demo";
	const value = new URLSearchParams(window.location.search).get("mode");
	return MODES.some((option) => option.value === value)
		? (value as Mode)
		: "demo";
}

export function UiBreakHarness() {
	const [mode, setMode] = useState<Mode>(initialMode);
	const [preferences, setPreferences] = useState<
		Record<string, ChatPreference>
	>({});
	const items = useMemo(() => {
		return fixtureFor(mode).map((item) => ({
			...item,
			preference: preferences[item.jid] ?? item.preference,
		}));
	}, [mode, preferences]);

	function updatePreference(jid: string, patch: Partial<ChatPreference>) {
		setPreferences((current) => ({
			...current,
			[jid]: { ...(current[jid] ?? items[0]?.preference), ...patch },
		}));
	}

	function selectMode(next: Mode) {
		setMode(next);
		const url = new URL(window.location.href);
		url.searchParams.set("mode", next);
		window.history.replaceState(null, "", url);
	}

	return (
		<OmemoProvider>
			<div className="flex min-h-dvh justify-center bg-background p-6 pb-24 text-foreground">
				<div className="flex h-[calc(100dvh-7.5rem)] w-full max-w-[380px] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
					<header className="border-b border-border px-4 py-3">
						<h1 className="text-sm font-semibold">Conversations</h1>
						<p className="text-xs text-muted-foreground">
							{mode === "worst"
								? "Worst-case fixture"
								: `${items.length} shown`}
						</p>
					</header>
					<ConversationList
						items={items}
						activeJid={null}
						searchQuery=""
						filter="all"
						onClearSearch={() => undefined}
						onPreferenceChange={updatePreference}
						onMarkUnread={() => undefined}
						onDelete={() => undefined}
					/>
				</div>

				<div
					role="tablist"
					aria-label="Demo data"
					className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 gap-0.5 rounded-full border border-neutral-300 bg-neutral-200 p-0.5 font-sans text-xs shadow-sm dark:border-neutral-700 dark:bg-neutral-800"
				>
					{MODES.map((option) => (
						<button
							key={option.value}
							type="button"
							role="tab"
							aria-selected={mode === option.value}
							onClick={() => selectMode(option.value)}
							className={cn(
								"rounded-full px-3 py-1.5 whitespace-nowrap",
								mode === option.value
									? "bg-white font-medium text-neutral-900 shadow-sm dark:bg-neutral-100"
									: "text-neutral-600 dark:text-neutral-300",
							)}
						>
							{option.label}
						</button>
					))}
				</div>
			</div>
		</OmemoProvider>
	);
}
