// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
	assertSafeRemoteUrl,
	isPrivateHostname,
	readResponseWithLimit,
} from "#/lib/uploads/remote-url";

describe("remote URL safety", () => {
	it("accepts public HTTPS URLs", () => {
		expect(assertSafeRemoteUrl("https://cdn.example.com/a.png").host).toBe(
			"cdn.example.com",
		);
	});

	it("rejects plain HTTP, credentials, and local hosts", () => {
		expect(() => assertSafeRemoteUrl("http://cdn.example.com/a.png")).toThrow(
			"HTTPS",
		);
		expect(() =>
			assertSafeRemoteUrl("https://user:pass@cdn.example.com/a.png"),
		).toThrow("credentials");
		expect(() => assertSafeRemoteUrl("https://localhost/a.png")).toThrow(
			"local network",
		);
		expect(() => assertSafeRemoteUrl("https://192.168.1.2/a.png")).toThrow(
			"local network",
		);
	});

	it("recognizes private IPv4 and IPv6 ranges", () => {
		expect(isPrivateHostname("10.0.0.1")).toBe(true);
		expect(isPrivateHostname("172.20.0.1")).toBe(true);
		expect(isPrivateHostname("172.32.0.1")).toBe(false);
		expect(isPrivateHostname("fc00::1")).toBe(true);
		expect(isPrivateHostname("8.8.8.8")).toBe(false);
	});
});

describe("readResponseWithLimit", () => {
	it("rejects a declared oversize body before reading", async () => {
		const response = new Response("hello", {
			headers: { "content-length": "100" },
		});
		await expect(readResponseWithLimit(response, 10)).rejects.toThrow(
			"larger than",
		);
	});

	it("stops a streamed body at the limit", async () => {
		const chunk = new Uint8Array(6);
		let sent = 0;
		const body = new ReadableStream<Uint8Array>({
			pull(controller) {
				sent += chunk.byteLength;
				controller.enqueue(chunk);
				if (sent > 30) controller.close();
			},
		});
		const response = new Response(body);
		await expect(readResponseWithLimit(response, 10)).rejects.toThrow(
			"larger than",
		);
	});

	it("returns bodies within the limit", async () => {
		const response = new Response("hello");
		const data = await readResponseWithLimit(response, 10);
		expect(new TextDecoder().decode(data)).toBe("hello");
	});
});
