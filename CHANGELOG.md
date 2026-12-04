# Changelog

All notable changes to Avio are documented here.

Avio follows [Semantic Versioning](https://semver.org/). Pre-1.0 releases are
development previews: interfaces, storage formats, and behavior may change
without a deprecation period.

## [Unreleased]

### Added
- Profile settings backed by vCard-temp: avatar photo, display name,
  nickname, organization, role, email, time zone, and status message. The
  saved avatar also appears in the account menu.
- The call screen now captures real camera/microphone media on the active
  call, shows a live self-view for video, switches an audio call to video,
  and surfaces media permission failures.
- The call stage uses floating blurred islands for the header, controls,
  settings, and side chat. The side chat reuses the normal `MessageList` and
  `Composer` (compact panel variant) instead of a parallel implementation.
- Group audio/video call layout with an adaptive participant grid: the stage
  measures itself and picks the column count that yields the largest 16:9
  tiles, centers ragged last rows, and switches to two columns in portrait.
  Self video is mirrored, remote feeds attach per participant, and the header
  shows a rounded participant counter without repeating the call name. Group
  call buttons appear on rooms, and Settings > Calls previews the stage.
- Direct and group calls now render through one participant gallery. A 1:1
  call is just two tiles: the same focus-on-click spotlight, scrollable strip,
  speaking rings, overflow handling, and shared chat as a group call. The old
  solo video and centered audio stages are gone.
- Clicking a tile focuses that participant in a spotlight layout with a
  scrollable side or bottom strip; crowded galleries fold extra people into a
  "+N others" tile. Active speakers get a Meet-style blue ring driven by a
  shared Web Audio analyser, for local and remote tracks alike.
- The in-call chat is a resizable panel in the same split as the call stage,
  using the chat workspace's resizable primitives. It sits beside the stage on
  desktop and below it in portrait, remembers its size, and never overlaps the
  video. Minimizing or expanding a call crossfades between the stage and the
  mini bar, with reduced-motion fallbacks.
- One-to-one calls now negotiate over Jingle: local capture is sent to the
  selected resource, remote audio and video attach to the participant tiles,
  and accept, decline, end, mute, and camera controls drive the live session.
  TURN is configured through `VITE_TURN_*` build settings. Group calls remain a
  layout preview.
- Added a local coturn compose profile under `dev/turn/` for deterministic
  WebRTC testing on restrictive networks.
- Call timeline rows persist per account and device, then merge back into the
  transcript after a refresh or a later login. Deleting a conversation clears
  its local call history as well.
- Before a call is answered, the stage shows the peer or room identity with an
  Avio watermark loader instead of participant tiles. Tiles, focus, and media
  appear only once the call becomes active, for direct and group calls alike.
- Large calls cap the gallery at nine tiles: eight participants plus a "+N"
  tile. Clicking it, or the participant counter, opens a searchable
  participants panel that focuses anyone in the call. The stage now measures
  again after the waiting screen, so grids respect the header and footer
  padding instead of clipping at the top.
- Focusing a tile expands the participant name into a larger title at the
  top-left, in 1:1 and group calls alike.
- macOS camera and microphone usage descriptions, plus a Settings > Calls
  "Test devices" check that opens `getUserMedia` and shows a local preview.
- Call layout states: incoming accept/decline, outgoing ringing, active
  duration, a minimized call bar, and timeline rows for in-progress, missed,
  failed, declined, and ended calls. Settings > Calls previews every state.
  Media capture and Jingle signaling are not connected yet.
- Per-chat settings in the contact panel: mute notifications, pin, favorite,
  and archive, stored per account and shared with the chat list.
- Contact management in the contact panel: rename on the roster, remove the
  roster entry, and block/unblock with XEP-0191.
- Presence controls in the account menu: online, away, busy, invisible, and a
  custom status message, restored on reconnect and restart.
- "Notify while away" keeps system notifications while your status is away,
  busy, or invisible.
- "Close chat with Escape" and a read-receipts switch under Settings → Chats.
- OMEMO "Blind trust new devices" setting, matching Gajim's opt-in flow for
  trusting new devices until they are verified.
- Desktop foundation: single-instance launch, window state restore, tray menu,
  `xmpp:`/`avio://` deep links, native clipboard fallback, and file logging.
- Attachments now save through a native OS save dialog on desktop instead of
  `<a download>` or a webview blob URL.
- Desktop builds use the OS notification center through Tauri, with native
  permission requests and click-to-open routing. Browser notification copy and
  APIs are no longer used in the shell.
- Desktop builds keep the XMPP password in the OS keychain and migrate any
  legacy `sessionStorage` copy on first launch. Ad-hoc/unsigned builds skip the
  keychain so macOS does not show repeated login-keychain prompts.
- Pull-request CI now runs lint, typecheck, the rule audit, and the unit suite.
- Media attachments render in their own flush bubble, edge to edge, with the
  timestamp overlaid on the media.
- Remote images, video, and audio load automatically. Encrypted media shows a
  Retry action after an OMEMO unlock.

### Security
- Notification previews are no longer written to `localStorage`; only routing
  metadata is persisted, and the store is cleared when the session ends.
- XEP-0308 corrections are ignored unless they come from the target message's
  author.
- Encrypted attachment downloads enforce the size cap while streaming, reject
  redirects to private hosts, and require HTTPS.
- XEP-0363 upload slots must use http(s) without credentials; unreachable
  upload hosts are named in the failure message.
- Message send failures reported by the transport now mark the message failed
  instead of leaving it as "sent".

### Changed
- Desktop password saving is now opt-in with "Remember me" on the connect
  screen, so unsigned builds no longer trigger a
  keychain prompt unless asked.
- "Remember unlock" now keeps OMEMO usable for its 24-hour lifetime and
  disables the 10-minute idle lock; without it, OMEMO still locks after
  10 minutes.
- Long conversation lists are virtualized above 60 rows, so a 1,000-chat
  mailbox renders only the visible window.

### Fixed
- App chrome no longer selects as text; message content, inputs, and editable
  fields remain selectable.
- The chat list no longer forces a 380px minimum inside a narrower resizable
  panel. That conflict let the header and its notification button overflow
  over the conversation; header actions now also hide below 320px and the
  notification popover closes with the panel.
- Rail tooltips close when their button opens a dialog or changes the view.
- Conversation timestamps switch to a date after a week instead of growing
  into values like "1067d".
- Avatar initials skip a leading emoji, so names like "🙂 Aleksandra" show
  "AL" instead of a broken glyph pair.
- Truncated conversation names expose the full name on hover.
- Whitespace-only messages are no longer sent from the composer or by
  pressing Enter.
- Reconnects reset stale presence, typing, and room occupants.
- MAM and roster results that resolve after a session was superseded are
  discarded.
- Unencrypted attachment messages include the first download URL as a fallback
  body, so clients that ignore body-less OOB messages still render the file.
- OMEMO fingerprints show the raw 32-byte Curve25519 identity key as grouped
  lowercase hex, as XEP-0384 specifies, instead of a SHA-256 digest. They now
  match Gajim and Conversations. Trust already given to a key is unaffected.

## [0.1.0-dev.0] - 2026-10-29

### Added

- Direct XMPP messaging over WebSocket or BOSH, with discovery fallback.
- Roster, presence, typing indicators, unread counts, receipts, and read markers.
- Persistent optimistic message status, retry, replies, edits, reactions,
  forwarding, and local deletion.
- MUC group chats: room creation, service discovery, configuration, bookmarks,
  direct invites, invite requests, occupants, roles, and group info.
- Thread search, message groups, attachments, and native audio/video playback.
- Settings for appearance, sounds, chat behavior, notifications, and connection
  details.
- Persisted per-account notifications and room invite state.
- Responsive desktop dialog/mobile drawer primitives.
- Local Prosody development environment with a conference component.

### Security

- Relicensed Avio under GPLv3 to allow compatible OMEMO and OpenPGP work.
- Added a security status panel with transport and explicit E2EE state.
- Added an isolated OMEMO cryptographic spike; superseded by the opt-in
  support below.
- Added opt-in, experimental OMEMO 1:1 support with passphrase-encrypted key
  storage, PEP device discovery, explicit device trust, encrypted message
  transport, and locked placeholders. It is off by default and unaudited.
- Added optional "Remember unlock on this device" for OMEMO. It stores only the
  non-exportable key derived from the passphrase in IndexedDB, never the
  passphrase, and is cleared by Lock, logout, or the 10-minute idle lock.
- Added a default encryption preference for new direct chats.
- Added an explicit unencrypted fallback confirmation and message marker when
  no OMEMO device is available.
- Added a development-only warning that this build is not production ready.
- Production builds ship a Content-Security-Policy with hashed inline scripts
  and no `'unsafe-eval'`. See `docs/threat-model.md`.
- Incoming attachment links are limited to http(s), so unsafe schemes such as
  `javascript:` are dropped before rendering.
- New OMEMO passphrases need at least 12 characters and must not be common or
  repetitive. Existing passphrases still unlock.

### Changed

- The web build is now a static SPA with a prerendered shell
  (`.output/public`). Serve it with SPA fallback to `index.html`;
  `pnpm serve:static` does this locally.
- The contact/group info side panel is backed by a `panel` URL search param, so
  a refresh restores the panel for the selected conversation.
- Group reactions are sent as `groupchat` stanzas, rooms expose member JIDs to
  each other, and reaction chips now name who reacted.
- Group reactions are restored after a refresh from a tab-scoped snapshot,
  because Prosody's MUC history and MAM do not replay reaction-only stanzas.
- Accepting a contact request now also subscribes to that contact's presence,
  so presence is mutual instead of one-directional.
- The open conversation sends XEP-0333 displayed markers for new incoming
  messages, so other clients can show read receipts.
- Per-chat encryption choices now persist per account, including an explicit
  "off" under an OMEMO default, so a refresh no longer resets a chat to the
  default and silently changes its protection.
- Remote images, video, and audio load only after an explicit tap. Messages no
  longer contact file hosts automatically, so reading a chat does not reveal
  your IP or read time to the sender's host.
- Remembered OMEMO unlock keys expire after 24 hours; room reaction
  snapshots are cleared on logout.
- Group chats show a "Not encrypted" badge with an explanatory tooltip, since
  group OMEMO is not implemented yet.
- The generated CSP now allows `'wasm-unsafe-eval'` only, so libsignal's
  WebAssembly OMEMO engine works under the production policy. Browser smoke
  checks show no other CSP violations.
- Fixed transcript scrolling where new outgoing messages could leave a large
  un-scrollable blank area. Fixed a nested button in the group info tooltip,
  canonicalized the `?panel=` URL, and clarified invite previews (invite-only
  member label, bare inviter JID, join hint in the composer).
- Read state survives a refresh: delivered/read receipts are stored locally and
  re-applied when MAM replays the conversation. Add a Settings > Chats toggle to
  stop sending read receipts.
- Replaced browser-specific wording in the desktop UI with client/device
  wording for notifications, passwords, server capabilities, and OMEMO.
- "Encrypt new direct chats by default" is now a guided switch: turning it on
  before OMEMO is ready scrolls to setup/unlock and focuses the passphrase, and
  the default is saved only once OMEMO can encrypt.
- Settings > Security keeps only secondary passphrase-storage mechanics in a
  tooltip. Warnings, current state, and irreversible consequences stay visible.
- Added Repair keys (top up pre-keys and republish without changing identity) and
  Reset OMEMO (new identity/device, fresh passphrase, old device removed from
  the PEP list) to Security settings.
- Nested dialogs opened from Settings (such as Reset OMEMO) now render a
  dimming overlay above the parent dialog instead of inheriting its muted layer.
- Added repo Playwright smoke suites: `pnpm test:e2e` covers mutual presence,
  DM/group delivery, group invite/join, reactions (including refresh restore),
  transcript scrolling, and panel restore; `pnpm test:csp` checks the static
  build for CSP violations. Added a GitHub Actions workflow for both.
- OMEMO placeholders received while locked now decrypt automatically after
  unlock or device verification. Outgoing encrypted carbons from your other
  devices are decrypted and shown in the recipient conversation without
  duplicating the originating device's copy.
- Encrypted replies and edits now carry their metadata inside the OMEMO
  payload, so reply references and edit targets are not exposed in cleartext.
- Added a static Docker image and Compose example. The container runs Avio's
  Node static server with generated security headers; nginx/TLS/proxying stay
  outside the app container. See `docs/deployment.md`.
- Gajim-style onboarding: the connect screen discovers server endpoints
  (XEP-0156 host-meta with conventional-path probing) and supports optional
  host/port overrides. Settings gains a Server panel detecting TLS, MUC, XEP-0363
  upload, MAM, carbons, block list, PEP/vCard, and STUN/TURN (XEP-0215).
- Reaction tooltips expose tooltip semantics, and the group "Not encrypted"
  badge becomes icon-only on narrow screens so group names fit.
- README diagrams now show the federation trust boundary and the message/receipt
  lifecycle instead of the basic chain and state sketches.

- Unified the conversation list for DMs and rooms, with stacked participant
  avatars and a group badge.
- Added inviter-only pending room invites, sidebar preview, and read-only room
  MAM preview with an invite-only fallback before joining.
- Pending room invitees now show as "Invited" under Invites instead of appearing
  as members, even when the server already lists them as members-only affiliates.
- Raised the toast layer above dialog and drawer overlays.
- Made reactions single-select per user with animated enter/exit states.
- Added tooltips and a confirmation dialog to message actions.
- Moved the app version into `package.json` and exposed it through XMPP software
  version.
