import { test, expect, suppressMigrationDialog, waitForHydration } from './helpers';

test.use({ serviceWorkers: 'block' });

// モードのボタンは、見た目 (塗りつぶし) だけでなく、押された状態でもどちらのモードかを伝える。
test.describe('モードの切り替えのボタンの押された状態', () => {
  test.beforeEach(async ({ page }) => {
    await suppressMigrationDialog(page);
  });

  for (const path of ['/base64', '/url-encoder']) {
    test(`${path}: 選んでいるモードのボタンだけが押された状態になる`, async ({ page }) => {
      await page.goto(path);
      await waitForHydration(page);

      const encodeMode = page.getByRole('button', { name: 'エンコードモードに切り替える' });
      const decodeMode = page.getByRole('button', { name: 'デコードモードに切り替える' });

      await expect(encodeMode).toHaveAttribute('aria-pressed', 'true');
      await expect(decodeMode).toHaveAttribute('aria-pressed', 'false');

      await decodeMode.click();
      await expect(encodeMode).toHaveAttribute('aria-pressed', 'false');
      await expect(decodeMode).toHaveAttribute('aria-pressed', 'true');

      await encodeMode.click();
      await expect(encodeMode).toHaveAttribute('aria-pressed', 'true');
      await expect(decodeMode).toHaveAttribute('aria-pressed', 'false');
    });
  }
});
