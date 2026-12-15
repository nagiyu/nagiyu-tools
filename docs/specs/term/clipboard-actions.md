---
sources:
  - src/app/transit-converter/page.tsx
  - src/app/json-formatter/JsonFormatterClient.tsx
  - src/app/base64/Base64Client.tsx
  - src/app/url-encoder/UrlEncoderClient.tsx
  - src/app/hash-generator/HashGeneratorClient.tsx
  - src/app/timestamp-converter/TimestampConverterClient.tsx
  - src/app/vapid-generator/page.tsx
  - src/lib/clipboard.ts
sources_hash: 3bbf0282f2b0570e701ce61e9a84a398a30ac4962723ba64e060c524bc7852c4
---

# クリップボード操作

ツール画面の「クリップボードから読み取り」と「コピー」。ブラウザの Clipboard API で、端末のクリップボードを読み書きする。API の呼び方と失敗の扱いは nagiyu/nagiyu-browser の `docs/clipboard.md` にある。全ツールで操作と通知をそろえる要件は[共通の操作](../../requirements/functional/common-actions.md)にある。

## 説明

| 操作 | 成功したとき | 失敗したとき |
|---|---|---|
| 読み取り | 入力欄を、読み取った文字列に置き換える。入力欄のエラー表示を消す。[通知バー](./snackbar.md)に「クリップボードから読み取りました」(成功) | 読み取りの関数が投げたエラーのメッセージ (文言は nagiyu/nagiyu-browser の `docs/clipboard.md`) を通知バー (失敗) に出す。クリップボードが空のときも失敗とし、「クリップボードが空です」を出す。入力欄は変わらない |
| コピー | 結果をクリップボードに書く。通知バーに「クリップボードにコピーしました」(成功) | 「コピーに失敗しました」を通知バー (失敗) に出す |

- 失敗には、ブラウザが Clipboard API を持たない場合と、ブラウザが許可しなかった場合の両方が入る。理由は区別しない
- 空とみなすのは、読み取った文字列が長さ 0 のときだけ。空白だけの文字列は、そのまま入力欄に入れる
- 「コピー」は、コピーするものがあるときだけ押せる。読み取りは、画面にいつも出ていて押せる
- 読み取りがあるのは、乗り換え変換・JSON 整形・Base64・URL・ハッシュの 5 画面。タイムスタンプ変換と VAPID キー生成にはない
- コピーするもの

| 画面 | コピーするもの |
|---|---|
| 乗り換え変換・JSON 整形・Base64・URL・ハッシュ | 出力欄の文字列そのまま |
| タイムスタンプ変換 | 変換結果を 5 行にまとめたテキスト (タイムゾーン、日時、UTC (ISO 8601)、Unix 秒、Unix ミリ秒)。成功の文言は「変換結果をクリップボードにコピーしました」 |
| VAPID キー生成 | 押した側の鍵 (公開鍵か秘密鍵) |

## 理由

- ボタンを押したときだけ読み書きする。Clipboard API は、ユーザーの明示的な操作 (クリックなど) がないと使えないため
- 空の読み取りを失敗にする。成功にすると、入力していた内容が空で置き換わって消えるのに、成功の通知が出るため
