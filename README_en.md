<p align="center">
  <img src="./img/icon.png" alt="playbook-note" width="160" />
</p>

# playbook-note-api

https://playbook-note.poteto-mahiro.com/

[日本語](./README.md) | English

A Cloudflare Worker that serves basketball coaches and their playbooks.
Plays are written in [playbook-lang](https://github.com/poteto0/playbook-lang)
and compiled to SVG with its Wasm core. Try the language in the
[web playground](https://playbook-lang-app.poteto-mahiro.com/).

**Want to add a playbook? See [CONTRIBUTING_en.md](./CONTRIBUTING_en.md).**

## Usage

Served at `https://playbook-note-api.poteto-mahiro.com`. Data endpoints are
protected by [x402](https://www.x402.org/) at **10 JPYC per request** on
Polygon. Unpaid requests get `402 Payment Required` with the payment
requirements, so any x402 client (e.g. `@x402/fetch`) can call it directly.

- Network: Polygon (`eip155:137`)
- Token: JPYC `0xE7C3D8C9a439feDe00D2600032D5dB0Be71C3c29`
- Facilitator: [yen402](https://yen402.com)

The playbook-note web frontend calls the internal entrypoint (`Internal`) over a
service binding, so it is not charged.

## Development

```sh
pnpm install
pnpm dev        # http://localhost:8787 (x402 disabled)
pnpm dev:paid   # run with x402 enabled
pnpm typecheck
pnpm deploy
```

## Endpoints

| Path                                 | Returns                                      |
| ------------------------------------ | -------------------------------------------- |
| `/coaches`                           | coaches with their playbook count            |
| `/coaches/:id`                       | a coach with compiled playbooks and sources  |
| `/coaches/:id/playbooks/:playbookId` | one playbook with this coach's source        |
| `/coaches/:id/icon`                  | the coach's icon                             |
| `/playbooks/:id`                     | a playbook with each play's `code` and `svg` |

Response types and the Hono RPC `AppType` are exported from `src/index.ts`.

## License

[MIT](./LICENSE)
