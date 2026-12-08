Minecraft サーバーを Docker で管理する Web UI です。

## 構成

- Bun のワークスペースで、アプリの本体は `web/` にあります（Next.js、React、Tailwind CSS）。
- ルートの `package.json` のスクリプトは、`web/` の同じ名前のスクリプトを呼びます。
- `servers/` と `backups/` は、実行時に作られるデータで、git は無視します。

## コマンド

- `bun run check` は、Biome のリントとフォーマットの検査です。
- `bun run test:run` は、Vitest のユニットテストを1回だけ流します。
- `bun run build` は、Next.js のビルドです。
- `bun run test` は見張りのモードで、終わりません。
- `bun run fix` は、Biome の指摘を自動で直します。

## 規約

- ログは、`console.log` ではなく `web/src/lib/logger.ts` の `logger` で出します。
- テストは、対象のファイルと同じフォルダに `*.test.ts` として置きます。
- コンポーネントのファイルは PascalCase、ユーティリティのファイルは camelCase です。
- コミットのメッセージは `type: subject` の形です。
- type は `feat`、`fix`、`docs`、`refactor`、`test`、`chore` のどれかです。
- Biome の設定は `web/biome.json` にあります。

## 落とし穴

- `bun install` は、`prepare` のスクリプトで lefthook の git フックを入れます。
- フックは、コミットの前に検査とテストを、push の前にビルドを流します（`lefthook.yml`）。
- E2E のテスト（`bun run test:e2e`）は、Playwright のブラウザの導入が要ります。

## 文書

- 開発の手順、API の一覧、環境変数は `docs/development.md` にあります。
- 使う人向けの文書は `README.md` と `docs/` にあります。
