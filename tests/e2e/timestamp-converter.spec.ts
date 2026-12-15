import { test, expect, suppressMigrationDialog, waitForHydration } from './helpers';

test.use({ serviceWorkers: 'block' });

test.describe('タイムスタンプ変換ツール', () => {
  test.beforeEach(async ({ page }) => {
    await suppressMigrationDialog(page);
    await page.goto('/timestamp-converter');
    await waitForHydration(page);
  });

  test('入力欄で Enter を押すと、その欄の変換をする', async ({ page }) => {
    const utc = page.getByLabel('UTC（ISO 8601）');

    await page.getByPlaceholder('例: 1700000000', { exact: true }).fill('1700000000');
    await page.getByPlaceholder('例: 1700000000', { exact: true }).press('Enter');
    await expect(utc).toHaveValue('2023-11-14T22:13:20.000Z');
    await expect(page.getByText('Unix秒を日時に変換しました')).toBeVisible();

    await page.getByPlaceholder('例: 1700000000000').fill('1700000001000');
    await page.getByPlaceholder('例: 1700000000000').press('Enter');
    await expect(utc).toHaveValue('2023-11-14T22:13:21.000Z');

    await page.getByPlaceholder('例: 2026-03-15T12:34:56').fill('2026-03-15T12:34:56');
    await page.getByPlaceholder('例: 2026-03-15T12:34:56').press('Enter');
    await expect(utc).toHaveValue('2026-03-15T03:34:56.000Z');
  });

  test('欄が空白だけのときは、Enter を押しても変換しない', async ({ page }) => {
    const input = page.getByPlaceholder('例: 1700000000', { exact: true });

    await input.fill('   ');
    await input.press('Enter');

    await expect(page.getByLabel('UTC（ISO 8601）')).toHaveValue('');
    await expect(input).toHaveValue('   ');
  });
});
