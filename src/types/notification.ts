import type { ConversationKind } from "#/types/chat";

export type NotificationTab = "all" | "direct" | "group";

export interface StoredNotification {
	id: string;
	jid: string;
	kind: ConversationKind;
	name: string;
	/** Preview kept in memory for this tab only; never written to storage. */
	body?: string;
	timestamp: number;
	read: boolean;
	invite?: boolean;
}
