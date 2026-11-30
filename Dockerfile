# ベースイメージ
FROM node:26-alpine AS base

# ビルドステージ
FROM base AS builder
WORKDIR /app

# ビルド引数を受け取る
ARG APP_VERSION=1.0.0
ENV APP_VERSION=${APP_VERSION}

# アプリのビルドに要るファイルをコピー
COPY package*.json ./
COPY next.config.ts tsconfig.json ./
COPY src ./src/
COPY public ./public/

# 依存関係をインストール（ソースコード存在下で実行）
RUN npm ci

# web をビルドする
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# 本番ステージ
FROM base AS runner
WORKDIR /app

# ヘルスチェック用に curl をインストール
RUN apk add --no-cache curl

# Lambda Web Adapter のバイナリをコピー
COPY --from=public.ecr.aws/awsguru/aws-lambda-adapter:0.9.1 /lambda-adapter /opt/extensions/lambda-adapter

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000

# Next.js が生成した standalone ビルドをコピー
# standalone には必要な依存関係と server.js が全て含まれている
COPY --from=builder /app/.next/standalone ./

# public と static は別途コピーが必要
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/static ./.next/static

# アプリケーションを起動
CMD ["node", "server.js"]
