import { test, expect, suppressMigrationDialog, waitForHydration } from './helpers';

// tools サービスは Service Worker を登録しないが、ほかの spec と記法をそろえて block する
test.use({ serviceWorkers: 'block' });

test.describe('タイムスタンプ変換 - E2E', () => {
  test.beforeEach(async ({ page }) => {
    await suppressMigrationDialog(page);
    await page.goto('/timestamp-converter');
    await waitForHydration(page);
  });

  test('入力欄と結果欄は、名前で 1 つずつ取り分けられる', async ({ page }) => {
    // 読み上げで入力欄と結果欄を区別できるよう、テキストボックスの名前は重ならない
    const names = [
      'Unix タイムスタンプ（秒）',
      'Unix タイムスタンプ（ミリ秒）',
      '日時文字列',
      '日時（選択タイムゾーン）',
      'UTC（ISO 8601）',
      'Unix 秒',
      'Unix ミリ秒',
    ];
    for (const name of names) {
      await expect(page.getByRole('textbox', { name, exact: true })).toHaveCount(1);
    }
    await expect(page.getByRole('textbox', { name: 'Unix タイムスタンプ（秒）' })).toHaveCount(1);
  });

  test('Unix 秒を変換すると、結果欄の Unix 秒とミリ秒が埋まる', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Unix タイムスタンプ（秒）' }).fill('1700000000');
    await page.getByRole('button', { name: 'Unix秒を日時に変換する' }).click();

    await expect(page.getByRole('textbox', { name: 'Unix 秒', exact: true })).toHaveValue(
      '1700000000'
    );
    await expect(page.getByRole('textbox', { name: 'Unix ミリ秒', exact: true })).toHaveValue(
      '1700000000000'
    );
    // 入力欄は変換で書き換わらない
    await expect(page.getByRole('textbox', { name: 'Unix タイムスタンプ（ミリ秒）' })).toHaveValue(
      ''
    );
  });
});
