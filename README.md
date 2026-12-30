# Xavv Baileys V2

Xavv V2 is a compatibility fork/layer built on the upstream Baileys transport. The fork is packaged under the module name `@whiskeysockets/baileys`; the upstream implementation is installed internally under the dependency alias `baileys-upstream`.

## Requirements

- Node.js 23 or 24
- npm
- A WhatsApp account you are authorized to link

## Install from this GitHub repository

```bash
npm install github:xavianxdofficial/xavianXbaileysV2
```

The package is exposed under `@whiskeysockets/baileys`, so application code can use:

```js
const {
  makeWASocket,
  makeXavvSocket,
  useMultiFileAuthState
} = require('@whiskeysockets/baileys');
```

ESM is also supported:

```js
import {
  makeWASocket,
  makeXavvSocket,
  useMultiFileAuthState
} from '@whiskeysockets/baileys';
```

`makeWASocket` and `makeXavvSocket` use Xavv's defaults. `makeBaileysSocket` exposes the upstream constructor. Upstream named exports are re-exported.

## CLI and pairing

```bash
npm install
npm run check
npm start
```

Set `PAIRING_NUMBER` to a country-code-prefixed number or enter it when prompted. Pairing attempts and failures are printed to the terminal; the code is printed only after WhatsApp returns it. Leave the number blank to use QR login.

Set `XAVV_SESSION_DIR` to change the session directory. Keep session credentials private and never upload them.

## Current V2 foundation

- Upstream Baileys named exports are re-exported.
- Xavv socket defaults and one-attempt-per-socket newsletter follow.
- Reconnect backoff with visible disconnect/error logging.
- Pairing-code retry and visible failure reporting.
- Incoming message type-safe logging.
- ESM exports and Node 23/24 `require(ESM)` compatibility target.

## Important limitations

This foundation does not claim that every requested item is complete. `noSelfSync` behavior that deliberately invalidates messages or triggers receiver bugs is not implemented. Anti-ban cannot be guaranteed; use official, rate-limited behavior and message only consenting recipients. Logout imposed by WhatsApp cannot be prevented by a client library. Rich-message and protocol support depends on the upstream schema and server support.
