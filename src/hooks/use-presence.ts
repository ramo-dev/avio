import { useEffect, useState } from "react";

/**
 * Keeps an element mounted while it animates out. `visible` flips on the next
 * frame after mounting so CSS transitions run from the closed state.
 */
export function usePresence(open: boolean, duration = 220) {
	const [mounted, setMounted] = useState(open);
	const [visible, setVisible] = useState(open);

	useEffect(() => {
		if (open) {
			setMounted(true);
			const frame = requestAnimationFrame(() => setVisible(true));
			return () => cancelAnimationFrame(frame);
		}

		setVisible(false);
		const timeout = window.setTimeout(() => setMounted(false), duration);
		return () => window.clearTimeout(timeout);
	}, [open, duration]);

	return { mounted, visible };
}
