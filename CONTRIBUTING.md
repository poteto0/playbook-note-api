# コントリビューションガイド

日本語 | [English](./CONTRIBUTING_en.md)

プレイブック集を育てるのを手伝ってくれてありがとうございます！
ほとんどのコントリビューションは新しいプレイブックの追加で、`content/data`
以下にデータファイルを置くだけです。コードの変更は要りません。

## プレイブックの追加方法

プレイは [playbook-lang](https://github.com/poteto0/playbook-lang)
（コンパイラ v0.7.0）で書きます。
[Web playground](https://playbook-lang-app.poteto-mahiro.com/)
を使うとブラウザ上で書きながらプレビューできるので、できたものを 1 つずつ
`.playbook` ファイルとして保存してください。

どのレコードも専用のディレクトリを持ち、ディレクトリ名がそのまま id になります。

### 1. プレイを書く

`content/data/playbook/<playbookId>/` を作り、ステップごとに 1 つの
`.playbook` ファイルと `info.json` を置きます。

```txt
content/data/playbook/2/
├── info.json
├── horns-flare1.playbook
└── horns-flare2.playbook
```

```json
{
  "name": "horns-flare",
  "plays": ["horns-flare1.playbook", "horns-flare2.playbook"],
  "tagIds": ["1"]
}
```

- `plays` には、表示したい順番にファイル名を並べます。
- `tagIds` は `content/data/tag/<tagId>/info.json`
  （`{ "name": "Cutting", "color": "#E4FFA1" }`）を参照します。
  合うタグがなければ、同じ形で新しく追加してください。

### 2. コーチに紐づける

1 つのプレイブックを複数のコーチが使うこともあります。各コーチは自分が使う
プレイブックを並べ、そのコーチがそのプレイを使っている出典を添えます。

```jsonc
// content/data/coach/<coachId>/info.json
{
  "name": "Micah Nori",
  "born": "1974-04-08",
  "playbooks": [
    { "id": "1", "sourceUrl": "https://x.com/..." },
    { "id": "2", "sourceUrl": "https://youtube.com/..." },
  ],
}
```

**新しいコーチの場合**は、`content/data/coach/<coachId>/` に `info.json` と
正方形の `icon.png`（256×256 程度で十分です）を置き、
`content/data/coach/index.json` に id を追加してください。

### 3. ローカルで確認する

```sh
pnpm install
pnpm dev
curl http://localhost:8787/coaches/<coachId>/playbooks/<playbookId>
```

`pnpm dev` では x402 の課金が無効になっているので、そのまま curl できます。
レスポンスの各プレイに `svg` が入っていれば OK です。`"svg": null` の場合は
その `.playbook` ファイルのコンパイルに失敗しています。エラーは `pnpm dev`
のログに出ます。

### 4. プルリクエストを出す

説明欄に出典のリンクを書いてください。公開されている出典で確認できる
プレイだけを追加してください。

## コードの変更

プルリクエストを出す前に `pnpm typecheck` を通してください。
大きな変更の場合は、先に issue で方針を相談してください。

コントリビューションは [MIT License](./LICENSE) のもとで提供されるものとします。
