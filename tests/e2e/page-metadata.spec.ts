import { test, expect, suppressMigrationDialog } from './helpers';

/**
 * 各ページの <title> と canonical を、レンダリング後の HTML で確かめる。
 * ルートレイアウトの title.template が「%s - Tools」を足すため、ページ側の title に
 * 「- Tools」を重ねて書くと重複する。完全一致で見ないと、この重複を検出できない。
 */
const SITE_URL = 'https://tools.nagiyu.com';

const PAGES: { path: string; title: string; canonical?: string }[] = [
  { path: '/', title: 'Tools - 便利なオンラインツール集', canonical: SITE_URL },
  { path: '/transit-converter', title: '乗り換え変換ツール - Tools' },
  { path: '/base64', title: 'Base64 エンコーダー / デコーダー - Tools' },
  { path: '/hash-generator', title: 'ハッシュ生成ツール - Tools' },
  { path: '/json-formatter', title: 'JSON 整形ツール - Tools' },
  { path: '/timestamp-converter', title: 'タイムスタンプ変換ツール - Tools' },
  { path: '/url-encoder', title: 'URL エンコーダー / デコーダー - Tools' },
  { path: '/vapid-generator', title: 'VAPID キー生成ツール - Tools' },
  { path: '/offline', title: 'オフライン - Tools', canonical: '' },
  { path: '/not-exist-page', title: 'ページが見つかりません - Tools', canonical: '' },
];

test.describe('ページの title と canonical', () => {
  for (const { path, title, canonical } of PAGES) {
    test(`${path} の title と canonical`, async ({ page }) => {
      await suppressMigrationDialog(page);
      await page.goto(path);

      await expect(page).toHaveTitle(title);

      const link = page.locator('link[rel="canonical"]');
      const expected = canonical ?? `${SITE_URL}${path}`;
      if (expected === '') {
        await expect(link).toHaveCount(0);
      } else {
        await expect(link).toHaveAttribute('href', expected);
      }
    });
  }

  test('/vapid-generator の説明文は、サーバーで鍵を生成することを書いている', async ({ page }) => {
    await suppressMigrationDialog(page);
    await page.goto('/vapid-generator');

    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /サーバーで生成/
    );
  });
});
