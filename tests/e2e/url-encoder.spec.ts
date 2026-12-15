import { test, expect, suppressMigrationDialog, waitForHydration } from './helpers';

test.use({ serviceWorkers: 'block' });

const PLAIN_TEXT = 'a b&c=日本';
const ENCODED_TEXT = 'a%20b%26c%3D%E6%97%A5%E6%9C%AC';
const DECODE_FAILED = 'URLデコードに失敗しました。';

test.describe('URLエンコード', () => {
  test.beforeEach(async ({ page }) => {
    await suppressMigrationDialog(page);
    await page.goto('/url-encoder');
    await waitForHydration(page);
  });

  test('エンコードすると、結果欄にパーセントエンコードが出て、成功の通知が出る', async ({
    page,
  }) => {
    await page.getByRole('textbox', { name: 'テキスト', exact: true }).fill(PLAIN_TEXT);
    await page.getByRole('button', { name: '入力をURLエンコードする' }).click();

    await expect(page.getByRole('textbox', { name: '結果', exact: true })).toHaveValue(
      ENCODED_TEXT
    );
    await expect(
      page.getByRole('alert').filter({ hasText: 'URLエンコードしました' })
    ).toBeVisible();
  });

  test('デコードすると、結果欄に元の文字列が出て、成功の通知が出る', async ({ page }) => {
    await page.getByRole('button', { name: 'デコードモードに切り替える' }).click();
    await page
      .getByRole('textbox', { name: 'URLエンコード文字列', exact: true })
      .fill(ENCODED_TEXT);
    await page.getByRole('button', { name: '入力をURLエンコードからデコードする' }).click();

    await expect(page.getByRole('textbox', { name: '結果', exact: true })).toHaveValue(PLAIN_TEXT);
    await expect(page.getByRole('alert').filter({ hasText: 'URLデコードしました' })).toBeVisible();
  });

  test('壊れたパーセントエンコードをデコードすると、入力欄と通知に失敗が出て、結果は空のまま', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'デコードモードに切り替える' }).click();
    const input = page.getByRole('textbox', { name: 'URLエンコード文字列', exact: true });
    await input.fill('%E3%81');
    await page.getByRole('button', { name: '入力をURLエンコードからデコードする' }).click();

    await expect(page.getByRole('alert').filter({ hasText: DECODE_FAILED })).toBeVisible();
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(DECODE_FAILED);
    await expect(page.getByRole('textbox', { name: '結果', exact: true })).toHaveValue('');
  });

  test('モードを切り替えると、入力欄の名前が変わり、結果と失敗の表示が消える', async ({ page }) => {
    // 失敗の表示を出してから、エンコードへ戻す
    await page.getByRole('button', { name: 'デコードモードに切り替える' }).click();
    const decodeInput = page.getByRole('textbox', { name: 'URLエンコード文字列', exact: true });
    await decodeInput.fill('%E3%81');
    await page.getByRole('button', { name: '入力をURLエンコードからデコードする' }).click();
    await expect(decodeInput).toHaveAttribute('aria-invalid', 'true');

    await page.getByRole('button', { name: 'エンコードモードに切り替える' }).click();
    const encodeInput = page.getByRole('textbox', { name: 'テキスト', exact: true });
    await expect(encodeInput).not.toHaveAttribute('aria-invalid', 'true');
    await expect(encodeInput).toHaveValue('%E3%81');

    // 結果を出してから、デコードへ切り替える
    await page.getByRole('button', { name: '入力をURLエンコードする' }).click();
    const output = page.getByRole('textbox', { name: '結果', exact: true });
    await expect(output).toHaveValue('%25E3%2581');

    await page.getByRole('button', { name: 'デコードモードに切り替える' }).click();
    await expect(output).toHaveValue('');
    await expect(
      page.getByRole('button', { name: '入力をURLエンコードからデコードする' })
    ).toBeVisible();
  });

  test('コピーすると、結果がクリップボードに入り、通知が出る', async ({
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

    const copyButton = page.getByRole('button', { name: '結果をクリップボードにコピーする' });
    await expect(copyButton).toBeDisabled();

    await page.getByRole('textbox', { name: 'テキスト', exact: true }).fill(PLAIN_TEXT);
    await page.getByRole('button', { name: '入力をURLエンコードする' }).click();
    await expect(copyButton).toBeEnabled();
    await copyButton.click();

    await expect(
      page.getByRole('alert').filter({ hasText: 'クリップボードにコピーしました' })
    ).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(ENCODED_TEXT);
  });

  test('クリアすると、入力と結果が空になる', async ({ page }) => {
    const input = page.getByRole('textbox', { name: 'テキスト', exact: true });
    await input.fill(PLAIN_TEXT);
    await page.getByRole('button', { name: '入力をURLエンコードする' }).click();
    const output = page.getByRole('textbox', { name: '結果', exact: true });
    await expect(output).toHaveValue(ENCODED_TEXT);

    const clearButton = page.getByRole('button', { name: '入力と出力をクリアする' });
    await clearButton.click();

    await expect(input).toHaveValue('');
    await expect(output).toHaveValue('');
    await expect(clearButton).toBeDisabled();
  });
});
