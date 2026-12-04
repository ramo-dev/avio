import { vi } from "vitest";
import { createMemoryMessageReceiptStore } from "#/lib/storage/message-receipts";
import { createMemoryRoomInviteRequestStore } from "#/lib/storage/room-invite-requests";
import { createMemoryRoomInviteStore } from "#/lib/storage/room-invites";
import { createMemoryRoomReactionStore } from "#/lib/storage/room-reactions";
import { createMemorySessionStore } from "#/lib/storage/session";
import { createXmppStore } from "#/lib/xmpp/store";
import type { MessageReceiptStore, RoomReactionStore } from "#/types/storage";
import type { SendMessageInput, XmppAdapter, XmppEvent } from "#/types/store";

export function createStoreHarness(
	options: {
		idFactory?: () => string;
		roomReactionStore?: RoomReactionStore;
		messageReceiptStore?: MessageReceiptStore;
	} = {},
) {
	let listener: ((event: XmppEvent) => void) | null = null;
	const sent: SendMessageInput[] = [];
	const sessionStore = createMemorySessionStore();
	const roomInviteStore = createMemoryRoomInviteStore();
	const roomInviteRequestStore = createMemoryRoomInviteRequestStore();
	const roomReactionStore =
		options.roomReactionStore ?? createMemoryRoomReactionStore();
	const messageReceiptStore =
		options.messageReceiptStore ?? createMemoryMessageReceiptStore();

	const adapter: XmppAdapter = {
		connect: vi.fn(async () => undefined),
		disconnect: vi.fn(async () => undefined),
		sendMessage: vi.fn(async (input: SendMessageInput) => {
			sent.push(input);
		}),
		sendEncryptedMessage: vi.fn(async () => undefined),
		sendReaction: vi.fn(async () => undefined),
		sendDisplayedMarker: vi.fn(async () => undefined),
		getServerCapabilities: vi.fn(async () => ({
			domain: "example.com",
			transport: "websocket" as const,
			tls: false,
			mam: false,
			carbons: false,
			blocking: false,
			vcard: false,
			pep: false,
			muc: null,
			upload: null,
			externalServices: [],
		})),
		forwardMessage: vi.fn(async () => undefined),
		sendChatState: vi.fn(async () => undefined),
		setPresence: vi.fn(),
		getRoster: vi.fn(async () => [
			{
				jid: "bob@example.com",
				name: "Bob",
				subscription: "both" as const,
				groups: ["Work"],
				presence: { show: "offline" as const, priority: 0 },
			},
		]),
		getUploadService: vi.fn(async () => ({
			jid: "upload.example.com",
			maxSize: 10 * 1024 * 1024,
		})),
		getUploadSlot: vi.fn(async () => ({
			download: "https://cdn.example.com/file.png",
			upload: { url: "https://upload.example.com/file.png" },
		})),
		addContact: vi.fn(async () => undefined),
		acceptSubscription: vi.fn(async () => undefined),
		getProfile: vi.fn(async () => ({
			fullName: "",
			nickname: "",
			organization: "",
			role: "",
			email: "",
			timezone: "",
			avatar: null,
		})),
		saveProfile: vi.fn(async () => undefined),
		renameContact: vi.fn(async () => undefined),
		removeContact: vi.fn(async () => undefined),
		blockContact: vi.fn(async () => undefined),
		unblockContact: vi.fn(async () => undefined),
		getBlockedContacts: vi.fn(async () => []),
		createRoom: vi.fn(async (name: string) => ({
			jid: "room@conference.example.com",
			name,
			nick: "alice",
		})),
		leaveRoom: vi.fn(async () => undefined),
		inviteToRoom: vi.fn(async () => undefined),
		acceptRoomInvite: vi.fn(async () => undefined),
		declineRoomInvite: vi.fn(async () => undefined),
		getOmemoPep: vi.fn(async () => {
			throw new Error("OMEMO PEP is unavailable in the store test harness.");
		}),
		loadRoomPreview: vi.fn(async () => ({
			status: "ok" as const,
			messages: [],
		})),
		getRoomMemberJids: vi.fn(async () => []),
		startJingleCall: vi.fn(async () => "sid"),
		acceptJingleCall: vi.fn(async () => undefined),
		declineJingleCall: vi.fn(),
		endJingleCall: vi.fn(),
		subscribeCallEvents: vi.fn(() => () => undefined),
		subscribe: (next) => {
			listener = next;
			return () => {
				listener = null;
			};
		},
	};

	const store = createXmppStore({
		adapter,
		uploader: {
			upload: vi.fn(async (file: File) => ({
				id: "attachment-1",
				url: "https://cdn.example.com/file.png",
				name: file.name,
				kind: "image" as const,
				mimeType: file.type,
				size: file.size,
			})),
			uploadEncrypted: vi.fn(async (file: File) => ({
				body: `aesgcm://cdn.example.com/file.png#${"0".repeat(24)}${"0".repeat(64)}`,
				attachment: {
					id: "attachment-encrypted-1",
					url: "https://cdn.example.com/file.png",
					name: file.name,
					kind: "image" as const,
					mimeType: file.type,
					size: file.size,
					encryption: {
						scheme: "aesgcm" as const,
						iv: "0".repeat(24),
						key: "0".repeat(64),
						sourceUrl: `aesgcm://cdn.example.com/file.png#${"0".repeat(24)}${"0".repeat(64)}`,
					},
				},
			})),
		},
		sessionStore,
		roomInviteStore,
		roomInviteRequestStore,
		roomReactionStore,
		messageReceiptStore,
		now: () => 10_000,
		idFactory: options.idFactory ?? (() => "fixed"),
		reactionDelayMs: 0,
	});

	return {
		store,
		adapter,
		sessionStore,
		roomInviteStore,
		roomInviteRequestStore,
		sent,
		emit: (event: XmppEvent) => listener?.(event),
	};
}
