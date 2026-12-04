# Avio

<p align="center">
  <img src="src/assets/logo/Logo.svg" alt="Avio logo" width="96" height="96" />
</p>

## Your chats. Your server. Your rules.

> **Not ready for production.** Avio is a development preview at **0.1.0-dev.0**.
> Features, interfaces, storage formats, and XMPP behavior may change without notice.
> Use it for evaluation and development only; do not rely on it for important
> accounts or sensitive conversations yet.

Avio is a fast, friendly messaging app for the open network. It runs in your browser
and on your desktop, connects straight to the server you choose, and reaches anyone
on any server. No middleman. No lock-in.

It is built on XMPP, the open standard that works like email. Your address belongs
to you, your conversations live on your server, and the network is open to everyone.

---

## Why Avio

**Fast.** Messages appear the moment you press Enter. The ticks catch up on their
own. When the network drops, Avio reconnects quietly and the conversation carries on.

**Federated.** Your address can talk to an address anywhere else. Different server,
different country, different operator — it all works the way email does.

**Self-hosted.** Run your own server, host the app on your own domain, and give your
people addresses you control. Or join a server someone else already runs. The choice
is yours.

**Simple.** Sign in with an address and a password. That is the whole setup. The
layout is familiar, the keyboard works the way you expect, and the advanced settings
stay out of the way until you need them.

## Federated, like email

Most chat apps give you a username inside their building. Avio gives you an address
on the open network: `you@your-domain.com`. A friend on another server is still one
message away, and neither server needs permission from a platform to deliver it.

```mermaid
flowchart LR
    subgraph you["Your side"]
        direction TB
        app["Avio<br/>browser or desktop"]
        yourServer["Your XMPP server"]
        app -- "WSS · TLS" --> yourServer
    end

    subgraph them["Their side"]
        direction TB
        theirServer["Their XMPP server"]
        theirApp["Their client"]
        theirServer -- "WSS · TLS" --> theirApp
    end

    yourServer <-- "server-to-server federation" --> theirServer
    noService["There is no Avio service in the middle"]:::note
    noService -.-> yourServer
    noService -.-> theirServer

    classDef client fill:#e8f5e9,stroke:#2e7d32,color:#1b5e20
    classDef server fill:#e8eefc,stroke:#3f51b5,color:#1a237e
    classDef note fill:#fff8e1,stroke:#b58900,color:#5a4500
    class app,theirApp client
    class yourServer,theirServer server
```

That is the whole idea. You choose where your side of the conversation lives. Nobody
else has to choose the same place.

## Self-host the whole thing

Avio is a client, not a platform. There is no Avio service between you and your
messages.

- Run your own XMPP server — Prosody, ejabberd, or any standards-compliant server —
  and point Avio at it.
- Host the web app on your own domain, next to your server.
- Give your household, team, or community addresses you control.
- Keep the desktop app on the same server, with the same account.
- Skip the server when you do not want one: sign in to a friend's or community's
  server and use Avio like any other messenger.

Self-hosting is a choice here, not a requirement. Avio works the same either way.
`pnpm build` produces a static SPA in `.output/public` that any HTTPS host or
reverse proxy can serve; `pnpm serve:static` serves it locally.

For server operators: Avio needs a browser-friendly endpoint (WebSocket or BOSH) and
your app's origin allowed. When discovery is not configured, the advanced fields take
the endpoint directly. See [`docs/connections.md`](docs/connections.md) for server
configuration, discovery, Tauri, and troubleshooting.

## Fast, in practice

- **Send and move on.** Your message is on screen immediately, with delivery ticks
  following as the server and the other side catch up.
- **Reconnect without drama.** Close the lid, walk into a lift, lose Wi-Fi. Avio
  reconnects on its own and picks up where the conversation stopped.
- **Follow your conversations across devices.** A reply sent from your phone is
  already there on your laptop, and the other way around.
- **Scroll without losing your place.** History loads around you, the transcript
  holds still, and a jump-to-latest button appears when you drift away.
- **See what is happening now.** Presence, typing indicators, unread counts, and read
  receipts update as they happen, not on a refresh.

```mermaid
sequenceDiagram
    autonumber
    participant You as Avio user
    participant YourServer as Your server
    participant TheirServer as Their server
    participant Them as Them

    You->>You: Bubble appears immediately (pending)
    You->>YourServer: Message over WSS
    YourServer->>TheirServer: Federated delivery
    Note over YourServer: Held for offline delivery if they are away
    TheirServer->>Them: Message arrives
    Them-->>TheirServer: Delivered
    TheirServer-->>YourServer: Delivered
    YourServer-->>You: Delivered tick
    Them-->>TheirServer: Displayed marker
    TheirServer-->>YourServer: Displayed marker
    YourServer-->>You: Read tick
```

A dropped connection is a pause, not an interruption.

## Simple by default

- Sign in with your address and password. There is nothing else to configure.
- Avio discovers your server's connection settings automatically. Manual
  endpoints are only for unusual setups, with one-click use from discovery.
- Advanced connection settings exist for servers that need them. Most people never
  open that panel.
- Enter sends. Shift+Enter starts a new line.
- Conversations sit on one side, the chat on the other, and the whole thing folds
  into a comfortable layout on a phone.
- The browser and desktop apps use the same account and show the same conversations,
  so switching between them changes nothing.

## Private by default

- Your password is kept only in tab-scoped session storage so a refresh can restore
  the session. It is never written to `localStorage`, and it is cleared on logout and
  auth failure. The desktop build stores it in the OS keychain.
- Avio remembers your address and connection details on your device, and nothing more.
- Read receipts and typing indicators can be turned off in Settings > Chats.
- **End-to-end encryption is experimental.** OMEMO is opt-in per direct
  conversation and requires a local passphrase. The implementation is not
  independently audited, and messages remain readable by the server unless
  OMEMO is enabled and every participating device is verified.
- Messages render as plain text. Nothing inside a message can execute in your app.
- Your history lives on your server, under your rules. Back it up, move it, or delete
  it on your own terms.
- There is no Avio backend in the path. Your messages go from your device to your
  server, and nowhere else.

## Desktop, when you want it

Avio for desktop is the same client in a window of its own, built with Tauri. It uses
your system's web engine, so it stays small and starts fast — no bundled browser, no
second account, no background service.

The web app is the full product. The desktop app is simply the comfortable way to keep
Avio open all day.

## Get started

All you need is an XMPP address and its password.

1. Open Avio.
2. Enter your address, your password, and — if your server needs it — the connection
   address.
3. Start talking.

## Reuse first

Avio is built by composing what already exists, not by forking it per feature.

- **Search before building.** Check `src/components`, `src/lib`, and `src/hooks`
  first, then extend an existing component or helper with a prop or variant
  instead of creating a parallel one.
- **One experience per concept.** A 1:1 call and a group call are the same
  participant gallery with a different headcount. Differences belong in data
  and small variants, not separate screens or duplicate components.
- **Prefer the lazy, clever path.** Parameterize, compose, and delete the old
  implementation when the new one replaces it. The best refactor often removes
  more code than it adds.
- **DRY on the second use.** The second copy is the signal to extract shared
  behavior into `src/lib` or a hook. Keep components for rendering and keep
  protocol, formatting, and grouping logic out of them.
- **Respect the size budget.** Hand-written files stay under 300 lines. Split
  by responsibility, not by convenience.
- **Finish it or backlog it.** No half-built features, `TODO`, `FIXME`, or
  "implement later" stubs. If it cannot ship now, write a scoped entry in
  [`docs/backlog.md`](docs/backlog.md) with enough context to pick it up.

## Run Avio yourself

```bash
pnpm install
pnpm dev
```

Avio runs at `http://localhost:3000`. The web build is a front end you host yourself;
there is no Avio messaging backend to deploy. The desktop build wraps the same client
with Tauri.

## Under the hood

Standard XMPP over WebSocket or BOSH, with stream resumption, message carbons, and
delivery receipts. No proprietary server extensions, no vendor account, no relay
between you and your server.

---

Avio is in active development, with the web client as the reference implementation
and the desktop app built from that same client.

## Versioning

Avio uses [Semantic Versioning](https://semver.org/). The current release is
`0.1.0-dev.0`. Before `1.0.0`, preview releases may include breaking changes to
storage, configuration, and UI. See [`CHANGELOG.md`](CHANGELOG.md) for what changed.

## License

Avio is free software: you can redistribute it and/or modify it under the terms
of the GNU General Public License as published by the Free Software Foundation,
version 3.

Avio is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY;
without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR
PURPOSE. See the [GNU General Public License v3](LICENSE) for details.

Copyright (C) 2026 Avio contributors.
