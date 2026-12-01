---
sources:
  - src/app/api/health/route.ts
sources_hash: 67c7bd1a4d81c527ef214dbf6d7aec6ccd217fc203a5f842f9ede833491278ad
---

# システム系の API

業務の機能ではない API。死活確認だけがある。

## エンドポイント

| メソッド | パス | 権限 |
|---|---|---|
| GET | `/api/health` | なし |

## 入力と出力

- nagiyu/nagiyu-nextjs の `docs/health-route.md` で、`service` は `tools`。`version` は環境変数 `APP_VERSION`、なければ `1.0.0` ([Web の実行環境](../resource/web-runtime.md))
- 入力はない。サーバーが応答できるかだけを示す

## エラー

- ここで返すエラーを決めていない

## つながり

```mermaid
flowchart TD
    M[死活確認の呼び出し元] --> H["/api/health"]
```
