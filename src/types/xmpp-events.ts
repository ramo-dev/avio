import type {
	ChatMessage,
	Contact,
	MessageStatus,
	RoomInvite,
	RoomInviteRequest,
	RoomOccupant,
	RoomState,
} from "#/types/chat";
import type { OmemoEncryptedMessage } from "#/types/omemo";
import type { ConnectionStatus, PresenceState, XmppError } from "#/types/xmpp";

export type XmppEvent =
	| {
			type: "connection";
			status: ConnectionStatus;
			error?: XmppError;
			jid?: string;
	  }
	| { type: "roster"; contacts: Contact[] }
	| { type: "roster-name"; jid: string; name?: string }
	| { type: "roster-remove"; jid: string }
	| { type: "blocked"; jids: string[] }
	| { type: "unblocked"; jids: string[] }
	| { type: "presence"; jid: string; presence: PresenceState }
	| { type: "message"; message: ChatMessage }
	| {
			type: "omemo-message";
			jid: string;
			from: string;
			id?: string;
			direction: "incoming" | "outgoing";
			envelope: OmemoEncryptedMessage;
	  }
	| {
			type: "reactions";
			jid: string;
			messageId: string;
			senderJid: string;
			/** Occupant nick for group reactions, resolved against room occupants. */
			senderNick?: string;
			reactions: string[];
	  }
	| {
			type: "edit";
			jid: string;
			messageId: string;
			body: string;
			senderJid: string;
	  }
	| { type: "history"; messages: ChatMessage[] }
	| { type: "room"; room: RoomState }
	| {
			type: "room-membership";
			jid: string;
			membership: RoomState["membership"];
	  }
	| { type: "room-members"; jid: string; memberJids: string[] }
	| {
			type: "room-occupant";
			jid: string;
			occupant: RoomOccupant;
			action: "join" | "leave" | "update";
	  }
	| { type: "room-subject"; jid: string; subject: string }
	| { type: "room-left"; jid: string }
	| { type: "room-invites"; jid: string; invites: RoomInvite[] }
	| { type: "room-invite-request"; request: RoomInviteRequest }
	| { type: "room-invite-request-cleared"; roomJid: string }
	| { type: "room-invite-declined"; roomJid: string; from: string }
	| {
			type: "message-status";
			id?: string;
			stanzaId?: string;
			status: MessageStatus;
	  }
	| { type: "typing"; jid: string; typing: boolean }
	| {
			type: "subscription";
			jid: string;
			action: "subscribe" | "subscribed" | "unsubscribe" | "unsubscribed";
	  };
