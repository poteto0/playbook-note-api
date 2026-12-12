<p align="center">
  <img src="./img/icon.png" alt="playbook-note" width="160" />
</p>

# playbook-note-api

https://playbook-note.poteto-mahiro.com/

日本語 | [English](./README_en.md)

バスケットボールのコーチと、そのプレイブックを配信する Cloudflare Worker です。
プレイは [playbook-lang](https://github.com/poteto0/playbook-lang) で書かれていて、
Wasm コアで SVG にコンパイルされます。言語は
[Web playground](https://playbook-lang-app.poteto-mahiro.com/) で試せます。

**プレイブックを追加したい方は [CONTRIBUTING.md](./CONTRIBUTING.md) を見てください。**

## 使い方

`https://playbook-note-api.poteto-mahiro.com` で公開しています。
データ系のエンドポイントは [x402](https://www.x402.org/) で保護されていて、
**1 リクエスト 10 JPYC**（Polygon）です。支払いがないリクエストには
`402 Payment Required` と支払い条件を返すので、x402 対応クライアント
（`@x402/fetch` など）でそのまま叩けます。

- ネットワーク: Polygon (`eip155:137`)
- トークン: JPYC `0xE7C3D8C9a439feDe00D2600032D5dB0Be71C3c29`
- Facilitator: [yen402](https://yen402.com)

playbook-note の Web フロントは
service binding で内部用エントリポイント（`Internal`）を呼ぶので、課金されません。

## 開発

```sh
pnpm install
pnpm dev        # http://localhost:8787（x402 は無効）
pnpm dev:paid   # x402 を有効にして起動
pnpm typecheck
pnpm deploy
```

## エンドポイント

| パス                                 | 返すもの                                      |
| ------------------------------------ | --------------------------------------------- |
| `/coaches`                           | コーチ一覧（プレイブック数つき）              |
| `/coaches/:id`                       | コーチと、コンパイル済みプレイブック・出典    |
| `/coaches/:id/playbooks/:playbookId` | そのコーチの出典つきプレイブック 1 件         |
| `/coaches/:id/icon`                  | コーチのアイコン                              |
| `/playbooks/:id`                     | 各プレイの `code` と `svg` を含むプレイブック |

レスポンスの型と Hono RPC 用の `AppType` は `src/index.ts` から export しています。

## ライセンス

[MIT](./LICENSE)
