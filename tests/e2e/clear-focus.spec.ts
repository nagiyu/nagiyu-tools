import { test, expect, suppressMigrationDialog, waitForHydration } from './helpers';

test.use({ serviceWorkers: 'block' });

// 「クリア」は入力も出力も空になると自身が無効になる。キーボードで押したあともフォーカスを
// 見失わないよう、入力欄へ移ることを確かめる。
const PAGES = [
  { path: '/base64', name: 'Base64', placeholder: 'エンコードする文字列を入力してください...' },
  {
    path: '/url-encoder',
    name: 'URL エンコード',
    placeholder: 'エンコードする文字列を入力してください...',
  },
  { path: '/json-formatter', name: 'JSON 整形', placeholder: 'JSON を入力してください...' },
  {
    path: '/hash-generator',
    name: 'ハッシュ生成',
    placeholder: 'ハッシュ化する文字列を入力してください...',
  },
  {
    path: '/transit-converter',
    name: '乗り換え変換',
    placeholder: '乗り換え案内のテキストをここに貼り付けてください...',
  },
  { path: '/timestamp-converter', name: 'タイムスタンプ変換', placeholder: '例: 1700000000' },
];

test.describe('「クリア」のあとのフォーカス', () => {
  test.beforeEach(async ({ page }) => {
    await suppressMigrationDialog(page);
  });

  for (const { path, name, placeholder } of PAGES) {
    test(`${name}: キーボードで「クリア」を押すと、入力欄にフォーカスが移る`, async ({ page }) => {
      await page.goto(path);
      await waitForHydration(page);

      const input = page.getByPlaceholder(placeholder, { exact: true });
      const clearButton = page.getByRole('button', { name: '入力と出力をクリアする' });

      await input.fill('1700000000');
      await expect(clearButton).toBeEnabled();

      await clearButton.focus();
      await page.keyboard.press('Enter');

      await expect(input).toHaveValue('');
      await expect(clearButton).toBeDisabled();
      await expect(input).toBeFocused();
    });
  }
});
