/** A remote attachment URL must be HTTPS and must not target the local network. */
export function assertSafeRemoteUrl(raw: string): URL {
	let url: URL;
	try {
		url = new URL(raw);
	} catch {
		throw new Error("The encrypted file URL is invalid.");
	}
	if (url.protocol !== "https:") {
		throw new Error("Encrypted files must be downloaded over HTTPS.");
	}
	if (url.username || url.password) {
		throw new Error("The encrypted file URL must not contain credentials.");
	}
	if (isPrivateHostname(url.hostname)) {
		throw new Error(
			"The encrypted file URL points at a local network address.",
		);
	}
	return url;
}

export function isPrivateHostname(hostname: string): boolean {
	const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
	if (host === "localhost" || host === "::1" || host.endsWith(".local")) {
		return true;
	}
	const parts = host.split(".").map(Number);
	if (parts.length !== 4 || parts.some((part) => Number.isNaN(part))) {
		return host.startsWith("fc") || host.startsWith("fd");
	}
	const [first, second] = parts;
	return (
		first === 0 ||
		first === 10 ||
		first === 127 ||
		(first === 169 && second === 254) ||
		(first === 172 && second >= 16 && second <= 31) ||
		(first === 192 && second === 168)
	);
}

/** Reads a response body while refusing to allocate more than `limit` bytes. */
export async function readResponseWithLimit(
	response: Response,
	limit: number,
): Promise<ArrayBuffer> {
	const declared = Number(response.headers.get("content-length"));
	if (Number.isFinite(declared) && declared > limit) {
		throw new Error("The encrypted file is larger than this build supports.");
	}
	if (!response.body) {
		const data = await response.arrayBuffer();
		if (data.byteLength > limit) {
			throw new Error("The encrypted file is larger than this build supports.");
		}
		return data;
	}

	const reader = response.body.getReader();
	const chunks: Uint8Array[] = [];
	let total = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			total += value.byteLength;
			if (total > limit) {
				throw new Error(
					"The encrypted file is larger than this build supports.",
				);
			}
			chunks.push(value);
		}
	} finally {
		reader.releaseLock();
	}

	const merged = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		merged.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return merged.buffer;
}
