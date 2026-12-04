import { isDesktopShell } from "#/lib/platform/desktop-shell";

export async function copyText(text: string): Promise<void> {
	if (isDesktopShell()) {
		try {
			const { writeText } = await import(
				"@tauri-apps/plugin-clipboard-manager"
			);
			await writeText(text);
			return;
		} catch {
			// Fall through to the Web Clipboard API.
		}
	}
	await navigator.clipboard.writeText(text);
}
