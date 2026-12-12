import type { Metadata } from 'next';
import TimestampConverterClient from './TimestampConverterClient';
import { timestampConverterStructuredData, toJsonLd } from '@/lib/structuredData';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'タイムスタンプ変換ツール',
  description:
    'Unixタイムスタンプ（秒/ミリ秒）と日時文字列を相互に変換できる無料ツールです。主要な取引所のタイムゾーンに対応し、ブラウザ内で安全に変換できます。',
  alternates: {
    canonical: `${SITE_URL}/timestamp-converter`,
  },
};

export default function TimestampConverterPage() {
  return (
    <>
      <script type="application/ld+json">{toJsonLd(timestampConverterStructuredData)}</script>
      <TimestampConverterClient />
    </>
  );
}
