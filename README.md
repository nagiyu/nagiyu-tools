# nagiyu-tools

Tools は、日常で使う小さなツール (JSON 整形、エンコード、乗り換え案内の整形など) を 1 か所に集め、ブラウザの中で完結させるサービス。目的と要件は [`docs/`](./docs/) にある。

運用ルール・skill・agent・docs の正本は [nagiyu-platform](https://github.com/nagiyu/nagiyu-platform) にある。

## 構成

| 場所 | 中身 |
|---|---|
| ルート | Next.js のアプリ (`@nagiyu/tools`) |
| `infra/` | AWS CDK のアプリ。ルートとは別の npm プロジェクト |
| `docs/` | 要件と仕様 |

## 開発

```sh
npm ci
npm run dev            # next dev
npm run test:coverage  # カバレッジが 80% を下回ると失敗する
npm run test:e2e
npm run lint
npm run format:check
```

`infra/` は `infra/` の中で `npm ci` してから、各 script を使う。

PR では `.github/workflows/check.yml` が検査を流す。

## ブランチとリリース

進め方は nagiyu-platform の [ブランチの規約](https://github.com/nagiyu/nagiyu-platform/blob/develop/docs/platform/rules/branching.md) のとおり。このリポジトリで違う点だけを書く。

- 版は、ルートの `package.json` の `version` (`@nagiyu/tools`) で持つ。`release/vX.Y.Z` の `X.Y.Z` はこの版にそろえる
- develop と `integration/**` に入ると dev へ、master に入ると prod へ、`.github/workflows/deploy.yml` がデプロイする

## ライセンス

MIT と Apache-2.0 のどちらかを選んで使える (`MIT OR Apache-2.0`)。

- [MIT License](./MIT_LICENSE)
- [Apache License 2.0](./Apache_LICENSE)
