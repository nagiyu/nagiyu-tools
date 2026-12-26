import { readFromClipboard } from '@nagiyu/browser';

export const ERROR_MESSAGES = {
  CLIPBOARD_EMPTY: 'クリップボードが空です',
} as const;

/**
 * クリップボードの文字列を読み取る。空なら失敗として投げる。
 *
 * 呼び出し側は読み取った文字列で入力欄を置き換えるため、空を成功として返すと、
 * 入力していた内容が消えたうえに成功の通知が出てしまう。
 */
export const readClipboardText = async (): Promise<string> => {
  const text = await readFromClipboard();
  if (text === '') {
    throw new Error(ERROR_MESSAGES.CLIPBOARD_EMPTY);
  }
  return text;
};
