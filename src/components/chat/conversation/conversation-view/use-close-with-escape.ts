import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSettings } from "#/hooks/use-settings";

const IGNORE_SELECTOR =
	"input, textarea, select, [contenteditable='true'], [role='dialog'], [role='menu'], [role='listbox']";

/**
 * Closes the open conversation on Escape when the setting is on. Editable
 * fields, menus, and dialogs keep Escape for their own behavior so the
 * shortcut never steals a keystroke from what the user is doing.
 */
export function useConversationEscapeClose() {
	const { chats } = useSettings();
	const navigate = useNavigate();

	useEffect(() => {
		if (!chats.closeWithEscape) return;

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key !== "Escape" || event.defaultPrevented) return;
			const target = event.target as HTMLElement | null;
			if (target?.closest(IGNORE_SELECTOR)) return;
			event.preventDefault();
			void navigate({ to: "/chat" });
		}

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [chats.closeWithEscape, navigate]);
}
