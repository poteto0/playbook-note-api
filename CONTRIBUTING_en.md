# Contributing

[日本語](./CONTRIBUTING.md) | English

Thanks for helping grow the playbook collection! Most contributions are new
playbooks: data files under `content/data`, no code changes needed.

## Adding a playbook

Plays are written in [playbook-lang](https://github.com/poteto0/playbook-lang)
(compiler v0.7.0). You can write and preview plays in the browser with the
[web playground](https://playbook-lang-app.poteto-mahiro.com/), then save each
one as a `.playbook` file.

Every record lives in its own directory, and the directory name is its id.

### 1. Write the plays

Create `content/data/playbook/<playbookId>/` with one `.playbook` file per step,
plus an `info.json`:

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

- `plays` lists the files in the order they are shown.
- `tagIds` refers to `content/data/tag/<tagId>/info.json`
  (`{ "name": "Cutting", "color": "#E4FFA1" }`). Add a new tag the same way if
  none fits.

### 2. Link it to a coach

A playbook can be shared by several coaches. Each coach lists the playbooks
they run, with a source showing that coach running it:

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

**New coach?** Create `content/data/coach/<coachId>/` with `info.json` and a
square `icon.png` (256×256 or so is plenty), then add the id to
`content/data/coach/index.json`.

### 3. Check it locally

```sh
pnpm install
pnpm dev
curl http://localhost:8787/coaches/<coachId>/playbooks/<playbookId>
```

`pnpm dev` disables the x402 paywall, so plain curl works.
Each play in the response should have an `svg`. `"svg": null` means the
`.playbook` file failed to compile; the error is printed in the `pnpm dev` log.

### 4. Open a pull request

Include the source link(s) in the description. Please only add plays you can
attribute to a public source.

## Code changes

Run `pnpm typecheck` before opening a pull request. For larger changes, open an
issue first so we can agree on the approach.

By contributing, you agree that your contributions are licensed under the
[MIT License](./LICENSE).
