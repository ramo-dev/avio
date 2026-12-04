import type { CallSignalEvent } from "#/types/call";
import type { ChatMessage } from "#/types/chat";
import type { XmppAdapter, XmppEvent, XmppStore } from "#/types/store";

type LocalActions = Pick<
	XmppStore,
	| "addMessage"
	| "addHistory"
	| "startJingleCall"
	| "acceptJingleCall"
	| "declineJingleCall"
	| "endJingleCall"
	| "subscribeCallEvents"
>;

export function createLocalActions(
	adapter: XmppAdapter,
	handleEvent: (event: XmppEvent) => void,
): LocalActions {
	return {
		addMessage: (message: ChatMessage) =>
			handleEvent({ type: "message", message }),
		addHistory: (messages: ChatMessage[]) => {
			if (messages.length) handleEvent({ type: "history", messages });
		},
		startJingleCall: adapter.startJingleCall,
		acceptJingleCall: adapter.acceptJingleCall,
		declineJingleCall: adapter.declineJingleCall,
		endJingleCall: adapter.endJingleCall,
		subscribeCallEvents: (listener: (event: CallSignalEvent) => void) =>
			adapter.subscribeCallEvents(listener),
	};
}
