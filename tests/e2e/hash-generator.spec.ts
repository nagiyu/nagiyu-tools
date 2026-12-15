import { test, expect, suppressMigrationDialog, waitForHydration } from './helpers';

test.use({ serviceWorkers: 'block' });

const INPUT_TEXT = 'hello';
const SHA256_HELLO = '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824';
const SHA512_HELLO =
  '9b71d224bd62f3785d96d46ad3ea3d73319bfbc2890caadae2dff72519673ca72323c3d99ba5c11d7c7acc6e14b8c5da0c4663475c2e5c3adef46f73bcdec043';

// 生成のボタンの読み上げの名前は「入力文字列のハッシュ」で始まる
const GENERATE_BUTTON_NAME = /^入力文字列のハッシュ/;

test.describe('ハッシュ生成', () => {
  test.beforeEach(async ({ page }) => {
    await suppressMigrationDialog(page);
    await page.goto('/hash-generator');
    await waitForHydration(page);
  });

  test('既定の SHA-256 で生成すると、ハッシュ値が出て、成功の通知が出る', async ({ page }) => {
    await page.getByRole('textbox', { name: 'テキスト', exact: true }).fill(INPUT_TEXT);
    await page.getByRole('button', { name: GENERATE_BUTTON_NAME }).click();

    await expect(page.getByRole('textbox', { name: 'ハッシュ値', exact: true })).toHaveValue(
      SHA256_HELLO
    );
    await expect(
      page.getByRole('alert').filter({ hasText: 'ハッシュを生成しました' })
    ).toBeVisible();
  });

  test('アルゴリズムを SHA-512 に切り替えて生成すると、SHA-512 のハッシュ値が出る', async ({
    page,
  }) => {
    const algorithm = page.getByRole('combobox', { name: 'アルゴリズム' });
    await algorithm.selectOption('SHA-512');
    await expect(algorithm).toHaveValue('SHA-512');

    await page.getByRole('textbox', { name: 'テキスト', exact: true }).fill(INPUT_TEXT);
    await page.getByRole('button', { name: GENERATE_BUTTON_NAME }).click();

    await expect(page.getByRole('textbox', { name: 'ハッシュ値', exact: true })).toHaveValue(
      SHA512_HELLO
    );
  });

  test('コピーすると、ハッシュ値がクリップボードに入り、通知が出る', async ({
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

    await page.getByRole('textbox', { name: 'テキスト', exact: true }).fill(INPUT_TEXT);
    await page.getByRole('button', { name: GENERATE_BUTTON_NAME }).click();
    await expect(copyButton).toBeEnabled();
    await copyButton.click();

    await expect(
      page.getByRole('alert').filter({ hasText: 'クリップボードにコピーしました' })
    ).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(SHA256_HELLO);
  });

  test('クリアすると、入力とハッシュ値が空になる', async ({ page }) => {
    const input = page.getByRole('textbox', { name: 'テキスト', exact: true });
    const output = page.getByRole('textbox', { name: 'ハッシュ値', exact: true });
    await input.fill(INPUT_TEXT);
    await page.getByRole('button', { name: GENERATE_BUTTON_NAME }).click();
    await expect(output).toHaveValue(SHA256_HELLO);

    const clearButton = page.getByRole('button', { name: '入力と出力をクリアする' });
    await clearButton.click();

    await expect(input).toHaveValue('');
    await expect(output).toHaveValue('');
    await expect(clearButton).toBeDisabled();
  });
});
