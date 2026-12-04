import { useEffect, useState } from "react";

/** Seconds since the call was answered, ticking once per second. */
export function useCallDuration(startedAt: number | null): number {
	const [now, setNow] = useState(() => Date.now());

	useEffect(() => {
		if (!startedAt) return;
		const timer = setInterval(() => setNow(Date.now()), 1000);
		return () => clearInterval(timer);
	}, [startedAt]);

	return startedAt ? Math.max(0, Math.round((now - startedAt) / 1000)) : 0;
}
