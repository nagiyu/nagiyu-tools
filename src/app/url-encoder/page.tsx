import type { Metadata } from 'next';
import UrlEncoderClient from './UrlEncoderClient';
import { toJsonLd, urlEncoderStructuredData } from '@/lib/structuredData';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'URL エンコーダー / デコーダー',
  description:
    'URLに含まれる文字列をパーセントエンコーディング形式へ変換し、エンコード済み文字列を元のテキストへデコードできる無料ツールです。ブラウザ内で完結するため、入力内容を外部に送信せずに変換できます。',
  alternates: {
    canonical: `${SITE_URL}/url-encoder`,
  },
};

export default function UrlEncoderPage() {
  return (
    <>
      <script type="application/ld+json">{toJsonLd(urlEncoderStructuredData)}</script>
      <UrlEncoderClient />
    </>
  );
}
