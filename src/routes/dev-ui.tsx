import { createFileRoute } from "@tanstack/react-router";
import { UiBreakHarness } from "#/components/dev/ui-break-harness/ui-break-harness";

export const Route = createFileRoute("/dev-ui")({
	component: DevUiRoute,
});

function DevUiRoute() {
	if (!import.meta.env.DEV) {
		return (
			<main className="grid min-h-dvh place-items-center bg-background p-6">
				<p className="text-sm text-muted-foreground">
					The UI break harness is only available in development.
				</p>
			</main>
		);
	}
	return <UiBreakHarness />;
}
