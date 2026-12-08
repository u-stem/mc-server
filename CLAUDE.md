# CLAUDE.md

- アプリ本体は `web/` にあり、ルートの `package.json` のスクリプトは `bun run --cwd web` で `web/` に委譲します。
- 依存の導入は `bun install --frozen-lockfile --ignore-scripts` を使います。
- ルートの `prepare` スクリプトは `lefthook install` で Git フックを入れるため、`--ignore-scripts` で止めます。
- 検証は `bun run check`、`bun run test:run`、`bun run build` の順に流します。
- `bun run test` は Vitest のウォッチモードなので、1回だけ流すときは `bun run test:run` を使います。
- `bun run fix` と `bun run fmt` はファイルを書き換えます。
- Biome の設定は `web/biome.json` にあります。
- ユニットテストは対象ファイルと同じディレクトリに `*.test.ts` として置きます。
- E2E テストは `web/e2e/` にあり、Playwright のブラウザの導入が要るため、通常の検証には含めません。
- ログ出力には `console.log` ではなく `web/src/lib/logger.ts` の `logger` を使います。
- コミットメッセージは `type: subject` の形で、type は `feat`、`fix`、`docs`、`refactor`、`test`、`chore` のどれかです。
- 開発手順の詳細は `docs/development.md` にあります。
