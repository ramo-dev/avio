<div align="center">
<img src="src/assets/logo/Logo.svg" alt="Avio logo" width="96" height="96" />

<h1>Avio</h1>
<h3>Your chats. Your server. Your rules.</h3>

<p>
  <img src="https://img.shields.io/badge/TanStack_Start-FF4154?style=for-the-badge" alt="TanStack Start" />
  <img src="https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Tauri_v2-24C8DB?style=for-the-badge&logo=tauri&logoColor=white" alt="Tauri v2" />
  <img src="https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white" alt="pnpm" />
  <img src="https://img.shields.io/badge/License-GPL--3.0-3DA639?style=for-the-badge" alt="GPL-3.0" />
</p>

<p><strong>A fast, friendly XMPP client for the open network, built for people who want their conversations to live on a server they choose.</strong></p>
</div>

> **Development preview: `0.1.0-dev.0`.** Avio is not production-ready. Features,
> interfaces, storage formats, and XMPP behavior may change without notice. Use it
> for evaluation and development, not for important accounts or sensitive
> conversations yet.

---

## Federated, like email

Avio is built on XMPP, the open messaging standard that works the way email does. Your address is `you@your-domain.com`, your conversations live on your server, and a friend on another server is still one message away. Neither server needs permission from a platform to deliver it.

```mermaid
flowchart LR
    A["Avio<br/>browser or desktop"] -- "WSS / TLS" --> S1["Your XMPP server"]
    S1 <-- "server-to-server federation" --> S2["Their XMPP server"]
    S2 -- "WSS / TLS" --> B["Their client"]
```

There is no Avio account service, no relay, and no Avio server in the middle.

---

## Tech Stack

| Layer | What Avio uses |
| --- | --- |
| **Frontend** | TanStack Start (SPA mode), React 19, TypeScript, Tailwind CSS v4, Base UI + shadcn/ui, Vite |
| **Desktop** | Tauri v2 (Rust): native window, tray, notifications, deep links, OS keychain |
| **XMPP** | `stanza`, WebSocket and BOSH transports, stream management, carbons, MAM, receipts, MUC, XEP-0363 uploads, OMEMO via `libomemo.js` |
| **Tooling** | pnpm, Biome, Vitest, Playwright, Tauri CLI |

---

## Key Features

### 1. Private, federated messaging
Direct chats over standard XMPP, with optimistic sends, delivery and read receipts, typing indicators, and presence. Carbons keep conversations in sync across devices, and MAM history restores them after a refresh. If the connection drops, Avio reconnects quietly with bounded exponential backoff.

### 2. Group chats
Basic MUC rooms: create or join, invite people, bookmark rooms, inspect
occupants, and react to messages. Room administration, moderation, and room MAM
are not implemented yet.

### 3. Attachments and rich messages
Share images, video, and files through XEP-0363 uploads. Reply, react, edit,
forward, or remove messages, and see media inline in the transcript. Message
bodies themselves always render as plain text.

### 4. OMEMO, experimental
End-to-end encryption for direct chats is opt-in per conversation and protected by a local passphrase. You can inspect device fingerprints and trust other devices, and encrypted attachments use XEP-0454. It has not been independently audited, and without OMEMO enabled the server can read messages.

### 5. A real desktop app
The same client wrapped in Tauri v2, using your system webview. It adds a native window, tray menu, OS notifications, `xmpp:`/`avio://` deep links, native save dialogs, and keychain-backed password storage, with no bundled browser and no second account.

### 6. Direct audio and video calls
One-to-one calls negotiate over Jingle and WebRTC. Remote audio and video
attach to the participant gallery, with mute, camera, minimize, in-call chat,
and local call history. A TURN relay can be configured at build time for
restrictive networks. Group calls still use the experimental layout preview;
group signaling and an SFU are not implemented.

---

## Quick Start

All you need is an XMPP address and its password.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000), enter your full address and
password, and connect. Most servers are discovered automatically; advanced
WebSocket or BOSH fields are there when discovery is not configured.

| Command | What it does |
| --- | --- |
| `pnpm verify` | Biome, typecheck, rule audit, unit tests, and production build |
| `pnpm test` | Vitest unit suite |
| `pnpm build` | Static SPA build in `.output/public` |
| `pnpm tauri:dev` | Desktop shell against the dev server |
| `pnpm xmpp:up` / `pnpm xmpp:down` | Start or stop the local Prosody test server |
| `pnpm test:integration` | Live XMPP tests against local Prosody (`pnpm xmpp:up` first) |

The local server provides `alice@localhost` / `alice123` and `bob@localhost` /
`bob123` on `ws://localhost:5280/xmpp-websocket`. It is for development only.

---

## Desktop

The desktop build is the same Avio client inside a Tauri v2 shell. It targets macOS, Windows, and Linux, stays small by using the system webview, and keeps the XMPP password in the OS keychain.

```bash
pnpm tauri:dev     # run the shell against the dev server
pnpm tauri:build   # bundle for the current OS (unsigned)
```

Tauri does not change the XMPP model: the web client remains the full product,
and the desktop app is the comfortable way to keep it open all day.

---

## Self-hosting

Avio is a client, not a platform. There is no Avio backend to deploy and no
Avio-hosted web version.

- `pnpm build` produces a static SPA in `.output/public`.
- `pnpm serve:static` serves that build locally with SPA fallback.
- Any HTTPS static host or reverse proxy can serve the same files.
- Point Avio at any standards-compliant XMPP server, such as Prosody or
  ejabberd, exposing WebSocket (`wss://`) or BOSH (`https://`).
- Allow the app's origin on the server, and use a valid TLS certificate.
- For calls across NATs, configure a TURN service with `VITE_TURN_URL`,
  `VITE_TURN_USERNAME`, and `VITE_TURN_CREDENTIAL`. See
  [`dev/turn/README.md`](dev/turn/README.md) for a local relay.

The same static build is the Tauri frontend and the browser development harness.
For server setup, discovery, CSP, and troubleshooting, see
[`docs/connections.md`](docs/connections.md). For the local Prosody container,
see [`dev/xmpp/README.md`](dev/xmpp/README.md).

---

## Privacy & Security

- **Messages are text.** Bodies render as plain text. Avio never renders XHTML-IM
  or raw HTML, so message contents cannot execute in the app.
- **Passwords stay out of `localStorage`.** The web client keeps a tab-scoped
  password in `sessionStorage` so a refresh can restore the session; it is
  cleared on logout and auth failure. The desktop build stores it in the OS
  keychain and migrates any legacy web copy on first launch.
- **Session details are remembered locally.** The address, transport URLs,
  resource, and chat preferences stay on the device so the app can restore your
  session. Read receipts and typing indicators can be turned off in
  Settings > Chats.
- **OMEMO is experimental and unaudited.** It is opt-in per direct conversation,
  requires a local passphrase, and only protects messages when enabled and every
  participating device is verified. Treat it as preview software, not a guarantee.
- **No Avio server sees your traffic.** Messages travel from your device to your
  server, then federate directly to the recipient's server. Your history lives
  under your server's rules.
- **Call media is WebRTC.** Jingle negotiates DTLS-SRTP media directly between
  peers. When a TURN relay is configured, it forwards encrypted media but
  cannot read it.
- **Strict transport.** Browsers and the desktop webview can only use `wss://` or
  `https://`; production endpoints must be TLS. A generated Content Security
  Policy restricts what the app may load and connect to.

---

## Project Structure

```text
src/
  components/   auth, chat, layout, settings, call, and shared UI
  lib/          XMPP adapters, store, OMEMO, storage, formatting
  hooks/        React bindings for stores and browser APIs
  providers/    app-wide context providers
  routes/       thin TanStack Start route files
  styles/       Tailwind layers and global CSS
  types/        shared domain types
src-tauri/      Tauri v2 desktop shell (Rust)
docs/           architecture, connections, security, backlog
dev/xmpp/       local Prosody container for development and tests
dev/turn/       local coturn relay for WebRTC development
```

Data flows one way: stanza events are normalized by `lib/xmpp` adapters, applied to the store, and read by components through selectors and hooks. Components never import stanza types.

---

## Contributing

Contributions are welcome. Avio uses **pnpm only** for installs and scripts.

- Use **Base UI**, never Radix, and **Remix Icon**, never Lucide or hand-rolled SVGs.
- Components compose and render; protocol, formatting, and grouping logic belongs
  in `src/lib`.
- Hand-written files stay under 300 lines. Extract shared logic on the second use.
- Run `pnpm verify` before opening a pull request. After React changes, also run
  `pnpm react:doctor`; after XMPP changes, run `pnpm test:integration` with
  `pnpm xmpp:up`.

The full component, typing, dependency, and security rules live in
[`AGENTS.md`](AGENTS.md). Deferred work is tracked in
[`docs/backlog.md`](docs/backlog.md), not in `TODO` comments.

---

## License

Avio is free software: you can redistribute it and/or modify it under the terms
of the GNU General Public License as published by the Free Software Foundation,
version 3.

Avio is distributed in the hope that it will be useful, but WITHOUT ANY
WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A
PARTICULAR PURPOSE. See the [GNU General Public License v3](LICENSE) for details.

Version `0.1.0-dev.0` follows [Semantic Versioning](https://semver.org/); see
[`CHANGELOG.md`](CHANGELOG.md) for what changed.

Copyright (C) 2026 Avio contributors.
