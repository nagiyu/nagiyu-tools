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
sources_hash: 710eac758e73edcb02ee1dc81408610fbeb85be1850927a78e55a359d9b4b0d2
---

# クリップボード操作

ツール画面の「クリップボードから読み取り」と「コピー」。ブラウザの Clipboard API で、端末のクリップボードを読み書きする。API の呼び方と失敗の扱いは nagiyu/nagiyu-browser の `docs/clipboard.md` にある。全ツールで操作と通知をそろえる要件は[共通の操作](../../requirements/functional/common-actions.md)にある。

## 説明

| 操作 | 成功したとき | 失敗したとき |
|---|---|---|
| 読み取り | 入力欄を、読み取った文字列に置き換える。改行 (CRLF・CR) は LF にそろえる。入力欄のエラー表示を消す。[通知バー](./snackbar.md)に「クリップボードから読み取りました」(成功) | 読み取りの関数が投げたエラーのメッセージ (文言は nagiyu/nagiyu-browser の `docs/clipboard.md`) を通知バー (失敗) に出す。入力欄は変わらない |
| コピー | 結果をクリップボードに書く。通知バーに「クリップボードにコピーしました」(成功) | 「コピーに失敗しました」を通知バー (失敗) に出す |

- 失敗には、ブラウザが Clipboard API を持たない場合と、ブラウザが許可しなかった場合の両方が入る。理由は区別しない
- 「コピー」は、コピーするものがあるときだけ押せる。読み取りは、画面にいつも出ていて押せる
- 読み取りがあるのは、乗り換え変換・JSON 整形・Base64・URL・ハッシュの 5 画面。タイムスタンプ変換と VAPID キー生成にはない
- コピーするもの

| 画面 | コピーするもの |
|---|---|
| 乗り換え変換・JSON 整形・Base64・URL・ハッシュ | 出力欄の文字列そのまま |
| タイムスタンプ変換 | 変換結果を 5 行にまとめたテキスト (タイムゾーン、日時、UTC (ISO 8601)、Unix 秒、Unix ミリ秒)。成功の文言は「変換結果をクリップボードにコピーしました」 |
| VAPID キー生成 | 押した側の鍵 (公開鍵か秘密鍵) |

## 理由

- 読み取った改行を LF にそろえるのは、入力欄に見えている値と、変換に使う値を同じにするため。入力欄 (textarea) は改行を LF にそろえて見せ、貼り付けや入力も LF になる。読み取った文字列をそのまま変換に使うと、見た目は同じでも、CRLF の入ったクリップボード (Windows では普通) から読み取ったときだけ、ハッシュや URL エンコードの結果が変わる
- ボタンを押したときだけ読み書きする。Clipboard API は、ユーザーの明示的な操作 (クリックなど) がないと使えないため
