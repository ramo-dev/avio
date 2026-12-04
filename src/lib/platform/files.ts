import { isDesktopShell } from "#/lib/platform/desktop-shell";

function webDownload(
	bytes: Uint8Array<ArrayBuffer>,
	name: string,
	type: string,
): void {
	const blob = new Blob([bytes], { type });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	link.rel = "noreferrer";
	link.click();
	window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

/** Saves bytes through a native dialog on desktop, a download on the web. */
export async function saveAttachmentBytes(
	bytes: Uint8Array<ArrayBuffer>,
	name: string,
	type = "application/octet-stream",
): Promise<boolean> {
	if (!isDesktopShell()) {
		webDownload(bytes, name, type);
		return true;
	}
	const { invoke } = await import("@tauri-apps/api/core");
	const path = await invoke<string | null>("save_attachment", {
		name,
		bytes: Array.from(bytes),
	});
	return path !== null;
}

/** Fetches a plain attachment and saves it through the same native path. */
export async function saveRemoteAttachment(
	url: string,
	name: string,
): Promise<boolean> {
	const response = await fetch(url, { credentials: "omit" });
	if (!response.ok) {
		throw new Error(`The file download failed (${response.status}).`);
	}
	const bytes = new Uint8Array(await response.arrayBuffer());
	return saveAttachmentBytes(
		bytes,
		name,
		response.headers.get("content-type") ?? undefined,
	);
}
