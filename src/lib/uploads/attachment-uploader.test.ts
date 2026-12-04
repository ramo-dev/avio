// @vitest-environment node

import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_ENCRYPTED_MEDIA_BYTES } from "#/lib/omemo/media";
import {
	createAttachmentUploader,
	insecureServiceUrlMessage,
	uploadFailureMessage,
	uploadServiceErrorMessage,
} from "#/lib/uploads/attachment-uploader";
import type { MediaCipher } from "#/types/attachment";
import type { XmppAdapter } from "#/types/store";

function adapter(overrides: Partial<XmppAdapter>): XmppAdapter {
	return overrides as unknown as XmppAdapter;
}

function file(size = 1024): File {
	return { name: "photo.png", size, type: "image/png" } as File;
}

function encryptedFile(bytes = new Uint8Array([1, 2, 3, 4])): File {
	return {
		name: "photo.png",
		size: bytes.byteLength,
		type: "image/png",
		arrayBuffer: async () => bytes.slice().buffer,
	} as File;
}

const cipher: MediaCipher = {
	async encrypt(data) {
		return {
			bytes: new Uint8Array(data.byteLength + 16).buffer,
			keyHex: "a".repeat(64),
			ivHex: "b".repeat(24),
		};
	},
	async decrypt() {
		return new ArrayBuffer(0);
	},
};

class FakeXhr {
	static last: FakeXhr | null = null;
	status = 200;
	upload: { onprogress?: (event: ProgressEvent) => void } = {};
	onload?: () => void;
	onerror?: () => void;
	onabort?: () => void;
	method = "";
	url = "";
	headers: Record<string, string> = {};
	body: unknown;
	sent = false;

	constructor() {
		FakeXhr.last = this;
	}
	open(method: string, url: string) {
		this.method = method;
		this.url = url;
	}
	setRequestHeader(name: string, value: string) {
		this.headers[name] = value;
	}
	send(body: unknown) {
		this.body = body;
		this.sent = true;
		this.onload?.();
	}
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("uploadServiceErrorMessage", () => {
	it("explains a missing XEP-0363 service", () => {
		const message = uploadServiceErrorMessage(
			new Error("No upload service discovered on: example.com"),
		);
		expect(message).toContain("XEP-0363");
		expect(message).toContain("upload component");
	});

	it("keeps the original error for other failures", () => {
		expect(uploadServiceErrorMessage(new Error("Connection lost."))).toBe(
			"Connection lost.",
		);
	});
});

describe("insecureServiceUrlMessage", () => {
	it("flags http:// URLs in a secure context", () => {
		vi.stubGlobal("window", { location: { protocol: "https:" } });
		expect(
			insecureServiceUrlMessage(
				"http://upload.example.com/file",
				"https://upload.example.com/file",
			),
		).toContain("insecure http:// URL");
	});

	it("allows http:// URLs during local development", () => {
		vi.stubGlobal("window", { location: { protocol: "http:" } });
		expect(
			insecureServiceUrlMessage(
				"http://localhost:5280/file",
				"http://localhost:5280/file",
			),
		).toBeNull();
	});

	it("allows https:// URLs", () => {
		vi.stubGlobal("window", { location: { protocol: "https:" } });
		expect(
			insecureServiceUrlMessage(
				"https://upload.example.com/file",
				"https://upload.example.com/file",
			),
		).toBeNull();
	});

	it("rejects non-http(s) schemes and credential-bearing URLs", () => {
		vi.stubGlobal("window", { location: { protocol: "https:" } });
		expect(
			insecureServiceUrlMessage(
				"https://upload.example.com/put",
				"data:text/html,<script>alert(1)</script>",
			),
		).toContain("unsupported URL");
		expect(
			insecureServiceUrlMessage(
				"javascript:alert(1)",
				"https://upload.example.com/file",
			),
		).toContain("unsupported URL");
		expect(
			insecureServiceUrlMessage(
				"https://user:pass@upload.example.com/put",
				"https://upload.example.com/file",
			),
		).toContain("unsupported URL");
	});
});

describe("uploadFailureMessage", () => {
	it("points at the reverse proxy for a 404", () => {
		expect(uploadFailureMessage(404)).toContain("reverse proxy");
	});

	it("names a size rejection", () => {
		expect(uploadFailureMessage(413)).toContain("too large");
	});
});

describe("createAttachmentUploader", () => {
	it("surfaces the discovered service failure", async () => {
		const uploader = createAttachmentUploader(
			adapter({
				getUploadService: async () => {
					throw new Error("No upload service discovered on: example.com");
				},
			}),
		);

		await expect(uploader.upload(file())).rejects.toThrow("XEP-0363");
	});

	it("refuses files above the server limit", async () => {
		const uploader = createAttachmentUploader(
			adapter({
				getUploadService: async () => ({
					jid: "upload.example.com",
					maxSize: 512,
				}),
			}),
		);

		await expect(uploader.upload(file())).rejects.toThrow("larger than");
	});

	it("refuses an http:// slot in a secure context", async () => {
		vi.stubGlobal("window", { location: { protocol: "https:" } });
		const uploader = createAttachmentUploader(
			adapter({
				getUploadService: async () => ({ jid: "upload.example.com" }),
				getUploadSlot: async () => ({
					upload: { url: "http://upload.example.com/put", headers: [] },
					download: "http://upload.example.com/file",
				}),
			}),
		);

		await expect(uploader.upload(file())).rejects.toThrow(
			"insecure http:// URL",
		);
	});

	it("refuses encrypted files above the local memory cap", async () => {
		const uploader = createAttachmentUploader(adapter({}), cipher);

		await expect(
			uploader.uploadEncrypted(file(MAX_ENCRYPTED_MEDIA_BYTES + 1)),
		).rejects.toThrow("encrypted attachment limit");
	});

	it("PUTs the file to the slot with its headers", async () => {
		vi.stubGlobal("XMLHttpRequest", FakeXhr);
		const uploader = createAttachmentUploader(
			adapter({
				getUploadService: async () => ({ jid: "upload.example.com" }),
				getUploadSlot: async () => ({
					upload: {
						url: "https://upload.example.com/put",
						headers: [{ name: "Authorization", value: "Bearer token" }],
					},
					download: "https://cdn.example.com/photo.png",
				}),
			}),
		);

		const result = await uploader.upload(file());

		expect(FakeXhr.last).toMatchObject({
			method: "PUT",
			url: "https://upload.example.com/put",
			headers: { Authorization: "Bearer token" },
			sent: true,
		});
		expect(result).toMatchObject({
			url: "https://cdn.example.com/photo.png",
			name: "photo.png",
			mimeType: "image/png",
		});
	});

	it("sizes the slot for ciphertext and returns an aesgcm body", async () => {
		vi.stubGlobal("XMLHttpRequest", FakeXhr);
		let slotRequest: { name: string; size: number; mediaType?: string } | null =
			null;
		const uploader = createAttachmentUploader(
			adapter({
				getUploadService: async () => ({ jid: "upload.example.com" }),
				getUploadSlot: async (_jid, request) => {
					slotRequest = request;
					return {
						upload: { url: "https://upload.example.com/put", headers: [] },
						download: "https://cdn.example.com/photo.png",
					};
				},
			}),
			cipher,
		);

		const result = await uploader.uploadEncrypted(encryptedFile());

		expect(slotRequest).toEqual({
			name: "photo.png",
			size: 20,
			mediaType: "application/octet-stream",
		});
		expect(result.body).toBe(
			`aesgcm://cdn.example.com/photo.png#${"b".repeat(24)}${"a".repeat(64)}`,
		);
		expect(result.attachment).toMatchObject({
			url: "https://cdn.example.com/photo.png",
			name: "photo.png",
			size: 4,
			encryption: {
				scheme: "aesgcm",
				iv: "b".repeat(24),
				key: "a".repeat(64),
				sourceUrl: result.body,
			},
		});
	});

	it("counts ciphertext against the server limit", async () => {
		const uploader = createAttachmentUploader(
			adapter({
				getUploadService: async () => ({
					jid: "upload.example.com",
					maxSize: 10,
				}),
				getUploadSlot: async () => ({
					upload: { url: "https://upload.example.com/put", headers: [] },
					download: "https://cdn.example.com/photo.png",
				}),
			}),
			cipher,
		);

		await expect(uploader.uploadEncrypted(encryptedFile())).rejects.toThrow(
			"after encryption",
		);
	});
});
