import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

/**
 * TypeScript のプロジェクトすべての土台になる ESLint 設定。
 *
 * 使う側の `eslint.config.mjs` から spread して使い、差分だけを後ろに足す。
 * React と Next.js を使わないパッケージでも使うため、それらの plugin は持ち込まない。
 */
export default defineConfig([
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    ignores: ['node_modules/**', 'dist/**', 'build/**', 'coverage/**', '.next/**', 'out/**', '**/*.json'],
  },
  {
    rules: {
      // TypeScriptのフィールドはコンストラクタで定義しないこと
      '@typescript-eslint/parameter-properties': [
        'error',
        {
          prefer: 'class-property',
        },
      ],
      // アクセス修飾子は必ず付けること
      '@typescript-eslint/explicit-member-accessibility': [
        'error',
        {
          accessibility: 'explicit',
          overrides: {
            constructors: 'no-public',
          },
        },
      ],
    },
  },
]);
