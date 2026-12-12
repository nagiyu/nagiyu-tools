import type { Metadata } from 'next';

// page.tsx はファイル全体が 'use client' で metadata を export できないため、title はここで持つ
export const metadata: Metadata = {
  title: 'オフライン',
};

export default function OfflineLayout({ children }: { children: React.ReactNode }) {
  return children;
}
