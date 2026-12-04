# Local XMPP test server

> **Dev/test only.** This container has no TLS, test-only credentials, permissive
> MUC settings, and local-only endpoints. Never use it in production; point Avio
> at a real XMPP server you administer instead. See `docs/connections.md`.

A minimal Prosody container for developing Avio against a real XMPP server.

## Start

From the repository root:

```bash
pnpm xmpp:up
```

This creates two accounts:

```text
alice@localhost / alice123
bob@localhost   / bob123
```

WebSocket endpoint:

```text
ws://localhost:5280/xmpp-websocket
```

On the Avio connect screen, open **Connection options** and enter the WebSocket URL above.

## Reset

```bash
pnpm xmpp:wipe
```

This stops the container and removes the Prosody data volume, including the
test accounts. `pnpm xmpp:up` recreates them.

Encrypted attachments use XEP-0454 and require an HTTPS upload service. This
dev container exposes `http://upload.localhost:5280/`, so plain attachments
work but encrypted media refuses to build a key URL. Test encrypted uploads
against an HTTPS XEP-0363 host or put a TLS reverse proxy in front of the dev
container.

## Network TLS Prosody

The encrypted upload integration test can target any TLS server that advertises
XEP-0363 over HTTPS:

```bash
XMPP_INTEGRATION=1 \
XMPP_WEBSOCKET_URL=wss://prosody.home/xmpp-websocket \
XMPP_UPLOAD_JID=alice@prosody.home \
XMPP_UPLOAD_PASSWORD='…' \
pnpm test:integration:encrypted
```

If the server uses a private CA, point Node at it with
`NODE_EXTRA_CA_CERTS=/path/to/ca.pem`. The test uploads random bytes, fetches
the ciphertext back, and verifies the AES-GCM round trip. It does not require
OMEMO or a second account.

## Integration test

With the container running:

```bash
pnpm test:integration
```

The test connects two Stanza clients, sends a message, and waits for the delivery receipt.

The image is a Debian Prosody 0.12 build with `prosody-modules`, which adds
`mod_http_upload` for attachment testing. After switching images once, run
`pnpm xmpp:wipe` before `pnpm xmpp:up` if old accounts behave oddly.

## End-to-end smoke

The live Playwright smoke exercises two accounts, mutual presence, DM delivery,
group invite/join, group reactions (including refresh restore), transcript
scrolling, the URL-backed info panel, and console errors.

```bash
pnpm exec playwright install chromium   # once
pnpm xmpp:up
pnpm test:e2e
```

The script starts `pnpm dev` itself if the app is not already running. Set
`APP_URL`, `XMPP_WS`, or `XMPP_PASSWORD` to target a different setup. It uses
`phiey@localhost` and `sam@localhost` from the compose file.

CSP smoke runs against the static build:

```bash
pnpm build
pnpm test:csp
```

It serves `.output/public` locally, logs in with a test-only `ws://` allowance
for the local Prosody, opens Settings > Security, and fails on any
`securitypolicyviolation`, page error, or console error.
