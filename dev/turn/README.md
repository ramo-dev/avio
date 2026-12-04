# Local TURN server

> **Dev/test only.** Static credentials, no TLS, and a fixed relay range. Never
> expose this server to the public internet. Production calls need a dedicated
> TURN service with TLS, short-lived credentials, and a bandwidth budget.

Some browsers and macOS network policies block local WebRTC host candidates
even when both peers are on the same machine. A local TURN relay makes media
tests deterministic. coturn provides both STUN and TURN; it is separate from
Prosody and is not an XMPP component.

## Start

Use the host's LAN address, not `127.0.0.1`, because the relay ports are
published by Docker:

```bash
export HOST_IP="$(ipconfig getifaddr en0)"
docker compose -f dev/turn/compose.yml up -d
```

If `en0` is not your active interface, try `ipconfig getifaddr en1`.

The dev credentials are `avio` / `avio-turn` on `turn:$HOST_IP:3478`.

## Point Avio at it

Start the app with the TURN settings. `VITE_TURN_RELAY=1` forces relay
candidates, which is useful for testing; omit it to allow direct or STUN paths.

```bash
HOST_IP="$(ipconfig getifaddr en0)"
VITE_TURN_URL="turn:$HOST_IP:3478?transport=tcp" \
VITE_TURN_USERNAME=avio \
VITE_TURN_CREDENTIAL=avio-turn \
VITE_TURN_RELAY=1 \
pnpm dev
```

The same variables work with `pnpm tauri:dev` and `pnpm tauri:build`; they are
compiled into the client bundle, so dev credentials must not be used for a
release.

Optional STUN-only configuration:

```bash
VITE_STUN_URL="stun:$HOST_IP:3478" pnpm dev
```

## Stop

```bash
docker compose -f dev/turn/compose.yml down
```

## Production

- Run coturn on a public host with UDP/TCP 3478 and TLS 5349.
- Open the relay range and set `external-ip`.
- Use time-limited TURN credentials from your own API, not static users.
- Keep TURN out of Prosody. Jingle is client-to-client; TURN only relays media.
- Group calls need an SFU, not just TURN, once rooms grow beyond a small mesh.
