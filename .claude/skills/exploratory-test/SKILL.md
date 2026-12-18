---
name: exploratory-test
description: Tools の探索的テストの、サービスに固有の部分。探索的テストの Issue を進めるとき、Tools をローカルで起動してブラウザで探索するとき、探索担当のサブエージェントに Tools の起動の手順と勘所を渡すときに使う。探索担当に渡すパス、起動の手順と勘所を持つ。
---

# 探索的テスト (Tools)

進め方の指針 (準備、探索担当の回し方、後片付け、起票の進め方、探索担当への共通の指示) は、nagiyu-platform の [`exploratory-test`](https://github.com/nagiyu/nagiyu-platform/blob/develop/.claude/skills/exploratory-test/SKILL.md) スキルにある。nagiyu-platform を `add_repo` で足し (読み取りだけでよい)、develop ブランチのそのスキルを読んで進める。このスキルは、指針の言う「サービスのスキル」にあたる。

記号の意味は次のとおり。

- `<ROOT>`: リポジトリルート
- `<W>`: web に割り当てたポート

## 探索担当に渡すパス

| 記号 | 値 |
|---|---|
| `<web ディレクトリ>` | `<ROOT>` |
| `<docs ディレクトリ>` | `<ROOT>/docs` |
| `<CI ワークフロー>` | `<ROOT>/.github/workflows/check.yml` |

## 起動の手順

起動の形は、指針の共通の指示の「起動手順」の手順 3 を基本にし、ここでは「事前のビルド」と「`.env.test` に足す環境変数」だけを書く。

事前のビルドは無い。認証が無く、AWS も使わないので、環境変数も偽のサーバーも要らない。`.env.test` が無いので、起動の形から `DOTENV_CONFIG_PATH` と `NODE_OPTIONS` の指定を外す。

## 勘所

- 数十万文字の入力は value setter で流す。クリップボードを使うツールは permissions を許可する。
- 初回の移行ダイアログは、`addInitScript` で `localStorage.setItem('tools-migration-dialog-shown', JSON.stringify('true'))` を入れると出ない。
- Base64 と URL の画面は、モードの切り替えと変換のボタンが同じ表示名 (「エンコード」「デコード」)。変換のボタンは aria-label (`/^入力を/`) で取る。`/^入力/` だと「入力と出力をクリアする」にも当たる。
- 入力欄と結果欄は `getByRole('textbox', { name: ..., exact: true })` で取る。`getByLabel('結果')` はコピーのボタンの aria-label にも当たり、`textarea[readonly]` は MUI が置く aria-hidden の影の textarea を拾う。
- 探索担当を複数にするときは、同じディレクトリで `next dev` を 2 つ起動できない (後から起動したほうが「Another next dev server is already running.」で終わる)。2 体目からは、リポジトリを作業ディレクトリへコピーして起動する。`node_modules` は `cp -al` (ハードリンク) で写す。シンボリックリンクにすると、Turbopack が Next.js を見つけられずに 500 を返す。
- HTTPS でない接続 (`crypto.subtle` が無い状態) は、`addInitScript` で `Object.defineProperty(crypto, 'subtle', { value: undefined })` として再現する。localhost 以外のホスト名で開くと、`next dev` ではハイドレーションされず、ボタンが押せない。
- 通知バーは、操作の前のクリックで直前の通知が閉じる影響を受けて、すぐ消えることがある。操作の後 100ms と 500ms の両方で見る。取るときは timeout を短くする (無いと 30 秒待つ)。
- 巨大な入力は 3000 万文字程度までにする。1 億文字を入れるとページが落ちる。数 MB を超えると変換と描画に数秒から十数秒かかるので、結果は `waitForFunction` で長めの timeout を取って待ち、失敗の通知も合わせて見る (失敗すると出力が空のままで、待ち続けることになる)。
- タイムスタンプ変換のタイムゾーンは `getByLabel('タイムゾーン', { exact: true })` で取る。exact が無いと、結果欄の「日時（選択タイムゾーン）」にも当たる。入力欄と結果欄は同じ名前 (「Unix タイムスタンプ（秒）」など) なので、`getByRole('textbox', { name: ..., exact: true })` の `.first()` が入力、`.nth(1)` が結果になる。
- ロケーターの取り違えで 30 秒ずつ止まらないよう、`page.setDefaultTimeout(8000)` を入れておく。
- `next` が 16.5 以上のブランチでは、`next dev` を起動するとリポジトリ直下に未追跡の `AGENTS.md` ができる。後片付けで消す。

### 勘所の足し方

探索担当が返す「このサービスを探索するときの勘所」のうち、次回の手戻りを減らすものを、この節に足す。コードや既存の E2E を読めば分かることは足さない。足すときは、探索的テストの Issue の対応として、このファイルを変える Draft の PR を出す。
