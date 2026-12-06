import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'public/mockServiceWorker.js', 'scripts/templates']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
    linterOptions: {
      // Problems and solutions must pass lint without disable comments (SPEC §7.9).
      reportUnusedDisableDirectives: 'error',
    },
  },
  {
    files: ['scripts/**/*.ts', 'vite.config.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/exercises/**/{problem,solutions}/**/*.{ts,tsx}', 'src/capstone/**/{problem,solutions}/**/*.{ts,tsx}'],
    linterOptions: { noInlineConfig: true },
  },
]);
