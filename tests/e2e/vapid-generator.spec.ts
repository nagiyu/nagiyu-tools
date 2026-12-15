import { test, expect, suppressMigrationDialog, waitForHydration } from './helpers';
import type { Page } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

// 公開鍵は非圧縮の P-256 の点 (0x04 + 64 バイト) の Base64url、秘密鍵は 32 バイトの Base64url
const PUBLIC_KEY_PATTERN = /^B[A-Za-z0-9_-]{86}$/;
const PRIVATE_KEY_PATTERN = /^[A-Za-z0-9_-]{43}$/;

const publicKeyField = (page: Page) => page.getByPlaceholder('生成後に公開鍵が表示されます');
const privateKeyField = (page: Page) => page.getByPlaceholder('生成後に秘密鍵が表示されます');

test.describe('VAPID キー生成', () => {
  test.beforeEach(async ({ page }) => {
    await suppressMigrationDialog(page);
    await page.goto('/vapid-generator');
    await waitForHydration(page);
  });

  test('生成すると、公開鍵と秘密鍵が出て、成功の通知が出る', async ({ page }) => {
    await expect(publicKeyField(page)).toHaveValue('');
    await expect(privateKeyField(page)).toHaveValue('');
    await expect(page.getByRole('button', { name: '公開鍵をコピーする' })).toBeDisabled();
    await expect(page.getByRole('button', { name: '秘密鍵をコピーする' })).toBeDisabled();

    await page.getByRole('button', { name: 'VAPIDキーを生成する' }).click();

    await expect(publicKeyField(page)).toHaveValue(PUBLIC_KEY_PATTERN);
    await expect(privateKeyField(page)).toHaveValue(PRIVATE_KEY_PATTERN);
    await expect(
      page.getByRole('alert').filter({ hasText: 'VAPIDキーを生成しました' })
    ).toBeVisible();
    await expect(page.getByRole('button', { name: '公開鍵をコピーする' })).toBeEnabled();
    await expect(page.getByRole('button', { name: '秘密鍵をコピーする' })).toBeEnabled();
  });

  test('生成し直すと、別の鍵の組に替わる', async ({ page }) => {
    const generateButton = page.getByRole('button', { name: 'VAPIDキーを生成する' });
    await generateButton.click();
    await expect(publicKeyField(page)).toHaveValue(PUBLIC_KEY_PATTERN);
    const firstPublicKey = await publicKeyField(page).inputValue();

    await generateButton.click();
    await expect(publicKeyField(page)).not.toHaveValue(firstPublicKey);
    await expect(publicKeyField(page)).toHaveValue(PUBLIC_KEY_PATTERN);
  });

  test('API が失敗を返すと、失敗の通知が出て、鍵は空のまま', async ({ page }) => {
    await page.route('**/api/vapid', (route) =>
      route.fulfill({ status: 500, json: { error: 'VAPIDキーの生成に失敗しました。' } })
    );

    await page.getByRole('button', { name: 'VAPIDキーを生成する' }).click();

    await expect(
      page.getByRole('alert').filter({ hasText: 'VAPIDキーの生成に失敗しました。' })
    ).toBeVisible();
    await expect(publicKeyField(page)).toHaveValue('');
    await expect(privateKeyField(page)).toHaveValue('');
    await expect(page.getByRole('button', { name: 'VAPIDキーを生成する' })).toBeEnabled();
  });

  test('API の応答の形が違うと、形式の不正の通知が出る', async ({ page }) => {
    await page.route('**/api/vapid', (route) =>
      route.fulfill({ status: 200, json: { publicKey: 'only-public' } })
    );

    await page.getByRole('button', { name: 'VAPIDキーを生成する' }).click();

    await expect(
      page.getByRole('alert').filter({ hasText: 'VAPIDキー生成APIのレスポンス形式が不正です。' })
    ).toBeVisible();
    await expect(publicKeyField(page)).toHaveValue('');
  });

  test('コピーすると、それぞれの鍵がクリップボードに入り、通知が出る', async ({
    page,
    context,
    browserName,
  }) => {
    // grantPermissions の clipboard-read / clipboard-write は Chromium だけが対応する
    // (json-formatter.spec.ts と同じ静的なスキップ)
    test.skip(
      browserName !== 'chromium',
      'clipboard-read/write の grantPermissions は Chromium のみ対応'
    );
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    await page.getByRole('button', { name: 'VAPIDキーを生成する' }).click();
    await expect(publicKeyField(page)).toHaveValue(PUBLIC_KEY_PATTERN);
    const publicKey = await publicKeyField(page).inputValue();
    const privateKey = await privateKeyField(page).inputValue();

    await page.getByRole('button', { name: '公開鍵をコピーする' }).click();
    await expect(
      page.getByRole('alert').filter({ hasText: 'クリップボードにコピーしました' })
    ).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(publicKey);

    await page.getByRole('button', { name: '秘密鍵をコピーする' }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(privateKey);
  });
});
