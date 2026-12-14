import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';

// page.tsx はファイル全体が 'use client' で metadata を export できないため、title と説明文はここで持つ
export const metadata: Metadata = {
  title: 'VAPID キー生成ツール',
  description:
    'Web Push 通知で使う VAPID の公開鍵・秘密鍵のペアを生成し、コピーして使える無料ツールです。鍵はサーバーで生成して返し、サーバーには保存せず、ログにも出しません。',
  alternates: {
    canonical: `${SITE_URL}/vapid-generator`,
  },
};

export default function VapidGeneratorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
