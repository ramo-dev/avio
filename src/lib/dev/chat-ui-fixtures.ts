import { OFFLINE_PRESENCE } from "#/lib/xmpp/presence";
import type { ChatMessage } from "#/types/chat";
import type { ConversationListItem } from "#/types/chat-ui";

const NOW = Date.UTC(2026, 11, 4, 12, 0, 0);

function message(
	id: string,
	body: string,
	overrides: Partial<ChatMessage> = {},
): ChatMessage {
	return {
		id,
		conversationJid: "bob@example.org",
		from: "bob@example.org",
		to: "alice@example.org",
		body,
		timestamp: NOW - 60_000,
		direction: "incoming",
		status: "delivered",
		...overrides,
	};
}

function item(
	overrides: Partial<ConversationListItem> & {
		jid: string;
		name: string;
	},
): ConversationListItem {
	return {
		kind: "direct",
		unread: 0,
		lastActivity: NOW - 60_000,
		presence: { ...OFFLINE_PRESENCE, show: "available" },
		typing: false,
		preference: {
			pinned: false,
			muted: false,
			favorite: false,
			archived: false,
		},
		...overrides,
	};
}

export const demoItems: ConversationListItem[] = [
	item({
		jid: "jane@acme.com",
		name: "Jane Doe",
		lastMessage: message("1", "See you at 5"),
	}),
	item({
		jid: "team@conference.acme.com",
		name: "Design Team",
		kind: "group",
		memberCount: 12,
		lastMessage: message("2", "Sam: pushed the new mockups"),
	}),
	item({
		jid: "marcus@acme.com",
		name: "Marcus Webb",
		unread: 2,
		lastMessage: message("3", "Can you review the PR?"),
		lastActivity: NOW - 3_600_000,
	}),
];

export const worstItems: ConversationListItem[] = [
	item({
		jid: "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
		name: "Bartholomew Fitzgerald",
		unread: 1284,
		lastMessage: message(
			"w1",
			"https://northwind-industries-holdings.example.com/reports/2026/Q3/regional-compliance-review-final-v12.pdf",
		),
		preference: {
			pinned: true,
			muted: false,
			favorite: false,
			archived: false,
		},
	}),
	item({
		jid: "aleksandra.wisniewska-kowalczyk@example.org",
		name: "Aleksandra Wiśniewska-Kowalczyk",
		lastMessage: message(
			"w2",
			"Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz",
		),
		presence: { ...OFFLINE_PRESENCE, show: "dnd" },
	}),
	item({
		jid: "jo@example.org",
		name: "Jo",
		lastMessage: message("w3", "ok"),
	}),
	item({
		jid: "🙂@example.org",
		name: "🙂 Aleksandra",
		lastMessage: message("w4", "🎉🎉🎉"),
	}),
	item({
		jid: "ops@conference.example.org",
		name: "Operations and Incident Response — EMEA / APAC / Americas",
		kind: "group",
		memberCount: 1284,
		unread: 999,
		typing: true,
		lastMessage: message(
			"w5",
			"Incident commander: we are failing over the primary database cluster now, expect elevated latency for the next 30 minutes.",
		),
	}),
	item({
		jid: "old@example.org",
		name: "Old Conversation",
		lastMessage: message("w6", "archived message", {
			timestamp: Date.UTC(2024, 0, 2),
		}),
		lastActivity: Date.UTC(2024, 0, 2),
		preference: { pinned: false, muted: true, favorite: false, archived: true },
	}),
];

export const singleItem: ConversationListItem[] = [
	demoItems[0] as ConversationListItem,
];

export const thousandItems: ConversationListItem[] = Array.from(
	{ length: 1000 },
	(_, index) =>
		item({
			jid: `member-${index}@example.org`,
			name: `Member ${index + 1}`,
			unread: index % 7,
			lastMessage: message(`bulk-${index}`, `Message ${index + 1}`, {
				timestamp: NOW - index * 60_000,
			}),
			lastActivity: NOW - index * 60_000,
		}),
);
