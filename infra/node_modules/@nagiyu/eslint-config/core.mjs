import { defineConfig } from 'eslint/config';
import base from './base.mjs';

/**
 * UI と Browser に依存してはいけないパッケージ (core、batch など) 向けの ESLint 設定。
 *
 * base に、UI 系のライブラリの import を止めるルールを足したもの。
 * 禁止の設定を使う側ごとに書くと、書き忘れたところで制限が効かなくなるため、ここで持つ。
 */
export default defineConfig([
  ...base,
  {
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@nagiyu/ui', '@nagiyu/browser', 'react', 'next', 'next/*'],
              message: 'core パッケージは UI/Browser に依存してはいけません',
            },
          ],
        },
      ],
    },
  },
]);
