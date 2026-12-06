---
sources:
  - infra/bin/tools.ts
  - infra/lib/cloudfront-stack.ts
  - infra/lib/github-actions-stack.ts
  - .github/workflows/deploy.yml
sources_hash: 349dffcbae466bde2fe68d652449a4648f889df7a69679ae432abc6ff63ae76e
---

# Tools のデプロイ先

Tools は、Web アプリ (Lambda の Function URL を CloudFront で配信) を AWS に載せる。dev と prod の両方にデプロイする。

## ホスト名

| 環境 | ホスト名 |
|---|---|
| dev | `tools.dev.nagiyu.com` |
| prod | `tools.nagiyu.com` |

DNS レコードは、dev は CloudFront の基底スタックが、prod は shared の CNAME が作る。詳しくは nagiyu-platform の [DNS レコードの作り方](https://github.com/nagiyu/nagiyu-platform/blob/develop/docs/platform/specs/deploy.md#dns-レコードの作り方) を参照。

## スタック

`infra/bin/tools.ts` が作る。環境は CDK の context `env` (既定は `dev`) で決まり、`{Env}` は `Dev` または `Prod`。dev と prod は別の AWS アカウントにある。

| スタック | 役割 | 含むリソース |
|---|---|---|
| `NagiyuToolsEcr{Env}` | イメージの置き場 | ECR リポジトリ |
| `NagiyuToolsLambda{Env}` | Web アプリの実行 | Lambda (Function URL つき)。ECR のスタックに依存する |
| `NagiyuToolsCloudFront{Env}` | Web アプリの配信 | CloudFront、Route53 の ALIAS (dev のみ)。Lambda のスタックに依存する |
| `NagiyuToolsGitHubActions{Env}` | このリポジトリの GitHub Actions が AWS に入るためのロール | IAM ロール (dev のアカウントは `nagiyu-tools-github-actions-dev` と `-pr`、prod のアカウントは `-prod`) |

CloudFront のスタックは `us-east-1` に固定する (CloudFront の制約)。ほかのスタックのリージョンは、環境変数 `CDK_DEFAULT_REGION` で、未設定なら `us-east-1`。

### GitHub Actions のロール

ロールは、同じ名前の GitHub Environment (`dev` / `prod`) のジョブか、PR のジョブ (`-pr`) だけが引き受けられる。権限は、デプロイが実際に使う操作を、このサービスの資材に絞っている。

| 権限 | 使うところ |
|---|---|
| CDK の bootstrap のロール (`cdk-hnb659fds-*`) の引き受け | `cdk diff` と `cdk deploy` |
| `nagiyu-tools-ecr-{env}` への push (push の最後に確かめるマニフェストの読み取りを含む) と、ECR のログイン | イメージの push |
| `NagiyuTools*` のスタックの `cloudformation:DescribeStacks` | スタックの出力の読み取り |
| public ECR のログイン | イメージのビルド (ベースイメージの pull) |

ロールができるまで CI は AWS に入れないため、スタックを最初に作るときは、合成したテンプレートを人が CloudFormation の画面から上げる。

## デプロイの流れ

`.github/workflows/deploy.yml` が行う。

| 項目 | 内容 |
|---|---|
| トリガー | develop・`integration/**`・master への push (文書・テスト・検査のワークフロー・画面の撮影の仕組みなど、デプロイする資材に関わらないものだけの変更では走らない)。手動実行 (環境と、差分を見るだけ (`diff`) かデプロイまで行う (`deploy`) かを選ぶ) |
| デプロイ先の環境 | 手動実行は選んだ環境。master への push は prod、それ以外の push は dev |
| AWS の認証 | デプロイ先の環境と同じ名前の GitHub Environment の変数 `AWS_ROLE_ARN` のロール |
| 並行実行 | 環境ごとに直列化する。実行中の run は止めず、待機中は最新だけ残す |
| イメージのタグ | コミットの SHA |

```mermaid
flowchart TD
    A[diff<br/>全スタックの差分] --> B[infrastructure-ecr<br/>ロール + ECR]
    B --> C[build<br/>イメージ]
    C --> D[infrastructure-app<br/>Lambda + CloudFront + ロール]
    D --> E[verify<br/>ヘルスチェック]
```

| ジョブ | 内容 |
|---|---|
| `diff` | 全スタックの `cdk diff` をログに残す。手動実行で `diff` を選んだときは、ここで終わる |
| `infrastructure-ecr` | `NagiyuToolsGitHubActions{Env}` と `NagiyuToolsEcr{Env}` をデプロイする。ロールに足した権限が、同じ実行の後続のジョブから効くよう、ロールのスタックを先に置く |
| `build` | ECR のスタックの出力からリポジトリを取り出し、イメージをビルドして push する |
| `infrastructure-app` | `NagiyuToolsLambda{Env}` と `NagiyuToolsCloudFront{Env}` をデプロイする |
| `verify` | CloudFront のスタックの出力からディストリビューションのドメイン名を取り出し、そのドメインの `/api/health` が 200 を返すまで確かめる |

CloudFront のキャッシュ削除は行わない。
