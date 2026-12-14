# CLAUDE.md

## 運用ルール

運用ルール・skill・agent・docs は [nagiyu-platform](https://github.com/nagiyu/nagiyu-platform) にある。
このリポジトリだけでセッションが始まったら、nagiyu-platform を add_repo で足して、その CLAUDE.md を読むこと。

## このリポジトリ固有のこと

- tools のサービスを持つ。中身は nagiyu-platform の `services/tools`・`infra/tools`・`docs/services/tools` から移したもの
- `docs/` の文書は frontmatter の `sources` と `sources_hash` で出典を持ち、PR で `.github/workflows/docs-sources.yml` が検査する。`sources` のコードを変えたら、文書の本文が今のコードと合っているかを確かめ、push の前に手元でハッシュを計算して `sources_hash` に書く。計算の仕方は nagiyu-workflows の README の「sources_hash の更新」にある。PR のコメントに出るハッシュは、検査が落ちたときの確かめに使い、写すために push しない
- `infra/` は CDK のアプリで、ルートとは別の npm プロジェクト。`npm ci` と各 script は `infra/` で行う
- `docs-site/` (docs の公開サイト) も、ルートとは別の npm プロジェクト。`npm ci` と各 script は `docs-site/` で行う
