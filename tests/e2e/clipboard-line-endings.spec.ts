import { test, expect, suppressMigrationDialog, waitForHydration } from './helpers';

/**
 * クリップボードの文字列に CRLF があっても、「クリップボードから読み取り」で取り込んだ値は、
 * 入力欄に見えている値 (改行は LF) と同じものとして変換されることを確かめる。
 * クリップボードの権限は Chromium のみ context.grantPermissions で与えると決定的に動く。
 */
test.describe('クリップボードから読み取った改行', () => {
  test.beforeEach(async ({ page }) => {
    await suppressMigrationDialog(page);
  });

  test('URL エンコード: CRLF を読み取っても、LF として変換する', async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(
      browserName !== 'chromium',
      'clipboard-read/write の grantPermissions は Chromium のみ対応'
    );

    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/url-encoder');
    await waitForHydration(page);

    await page.evaluate(() => navigator.clipboard.writeText('a\r\nb'));

    await page.getByRole('button', { name: 'クリップボードから読み取り' }).click();
    await expect(page.getByRole('textbox', { name: 'テキスト' })).toHaveValue('a\nb', {
      timeout: 15000,
    });

    await page.getByRole('button', { name: '入力をURLエンコードする' }).click();
    await expect(page.getByRole('textbox', { name: '結果' })).toHaveValue('a%0Ab');
  });
});
