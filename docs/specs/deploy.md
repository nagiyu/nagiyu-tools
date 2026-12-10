---
sources:
  - infra/bin/tools.ts
  - infra/lib/cloudfront-stack.ts
  - infra/lib/github-actions-stack.ts
  - infra/lib/ecr-stack.ts
  - .github/workflows/deploy.yml
sources_hash: 23d88bbcdb6332f7dec3aa4e501288579f12f8e3482f01d9de28bb0169dd3eca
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
| `NagiyuToolsEcr{Env}` | イメージの置き場 | ECR リポジトリ。dev はスタックを消すとイメージごと消える。prod は残す |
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
| トリガー | develop・`integration/**`・master への push (文書・テスト・検査のワークフロー・画面の撮影の仕組みなど、デプロイする資材に関わらないものだけの変更では走らない)。手動実行 (環境と、差分を見るだけ (`diff`) かデプロイまで行う (`deploy`) かを選ぶ。dev では、ロックの持ち主の PR 番号と、持ち越し (`hold`)、持ち越しへの付け替えだけ (`hold-only`) を渡す) |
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
| `diff` | dev ではロックを取り (下記)、全スタックの `cdk diff` をログに残す。手動実行で `diff` を選んだときと、ロックでデプロイしないと決まったときは、ここで終わる |
| `infrastructure-ecr` | `NagiyuToolsGitHubActions{Env}` と `NagiyuToolsEcr{Env}` をデプロイする。ロールに足した権限が、同じ実行の後続のジョブから効くよう、ロールのスタックを先に置く |
| `build` | ECR のスタックの出力からリポジトリを取り出し、イメージをビルドして push する |
| `infrastructure-app` | `NagiyuToolsLambda{Env}` と `NagiyuToolsCloudFront{Env}` をデプロイする |
| `verify` | CloudFront のスタックの出力からディストリビューションのドメイン名を取り出し、そのドメインの `/api/health` が 200 を返すまで確かめる。dev では、載せたブランチとコミットを、ロックの置き場の `nagiyu-tools/current` に書く |

CloudFront のキャッシュ削除は行わない。

### dev のロック

dev へのデプロイ (push と、手動実行の `deploy`) と、手動実行の `hold-only` では、`diff` の初めに nagiyu-workflows の dev のロックの部品を呼ぶ。ロックの置き場は dev のアカウントの S3 バケット `nagiyu-dev-lock` で、キーの形と部品の振る舞いは [nagiyu-workflows の dev のロック](https://github.com/nagiyu/nagiyu-workflows/blob/develop/docs/dev-lock.md) にある。手動実行の `diff` と、prod へのデプロイでは、ロックを使わない。

| 場面 | 振る舞い |
|---|---|
| push で、先頭のコミットをマージコミットに持つ PR を引けない | デプロイせずに、成功で終わる (`diff` の後続のジョブは走らない) |
| ほかのブランチのロックがある | 持ち主を警告に出し、差分を取らずに `diff` が成功で終わる。後続のジョブは走らず、デプロイしない。ロックが消えたら、手動実行で流し直す |
| 手動実行 | 渡した PR 番号をロックの持ち主にし、実行したブランチの最新を載せる。持ち越しを選ぶと、ロックのキーを `pr-{PR 番号}.hold` にする |
| 手動実行の `hold-only` | ビルドもデプロイもせず、渡した PR 番号のロックを持ち越しに付け替えるだけにする。環境に dev 以外を選ぶと失敗する |
| develop で走る | ロックを取る前に、マージ元の integration のロックを、持ち越しを含めてすべて消す |

ロックへの読み書きは、dev のロール (`nagiyu-tools-github-actions-dev`) で行う。権限はロックのバケットのポリシーが与えるので、ロールのスタックには足さない ([dev のロックの置き場](https://github.com/nagiyu/nagiyu-shared-infra/blob/develop/docs/specs/resource/dev-lock.md))。
