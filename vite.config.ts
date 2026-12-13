import { defineConfig } from 'vite';
import { configDefaults } from 'vitest/config';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkRunner } from './scripts/lib/check-runner-plugin.ts';

/**
 * React Compiler
 * - Default: annotation mode. Only functions (or modules) with a "use memo"
 *   directive are compiled, so classic re-render problems stay visible.
 * - REACT_COMPILER=all: compile like a real project that turned the compiler on
 *   (the compiler's default "infer" mode: every component and hook).
 */
const compileEverything = process.env.REACT_COMPILER === 'all';

/** GitHub Pages serves the app from /<repo>/. Set BASE_PATH when building for it. */
const base = process.env.BASE_PATH ?? '/';

/** github.com URL from package.json → repository.url (used for links in the app). */
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { repository: { url: string } };
const repositoryUrl = pkg.repository.url.replace(/^git\+/, '').replace(/\.git$/, '');

// jsdom with an `Iterator` shim for StackBlitz (see src/shared/test/iterator-shim.ts).
const JSDOM_ENVIRONMENT = './src/shared/test/jsdom-environment.ts';

const sharedTest = {
  environment: JSDOM_ENVIRONMENT,
  setupFiles: ['./src/shared/test/setup.ts'],
  css: { modules: { classNameStrategy: 'non-scoped' as const } },
};

export default defineConfig({
  base,
  build: {
    // The fake backend ships seeded data generators (faker's English locale is
    // most of the bundle). Bundle size is out of scope for this lab.
    chunkSizeWarningLimit: 2000,
  },
  define: {
    __REPOSITORY_URL__: JSON.stringify(repositoryUrl),
  },
  resolve: {
    alias: {
      '@shared': fileURLToPath(new URL('./src/shared', import.meta.url)),
      '@app': fileURLToPath(new URL('./src/app', import.meta.url)),
    },
  },
  plugins: [
    // "Run checks" button: dev server only (see the file for the security rules).
    checkRunner(),
    react(),
    babel({
      presets: [
        reactCompilerPreset({
          compilationMode: compileEverything ? 'infer' : 'annotation',
        }),
      ],
    }),
  ],
  test: {
    projects: [
      {
        extends: true,
        test: {
          ...sharedTest,
          name: 'infra',
          include: ['src/shared/**/*.test.{ts,tsx}', 'src/app/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
          exclude: [...configDefaults.exclude, '**/*.startup.test.ts'],
          testTimeout: 30_000,
        },
      },
      {
        // Startup code that must run like a fresh browser tab: no shared setup.
        extends: true,
        test: {
          name: 'startup',
          environment: JSDOM_ENVIRONMENT,
          include: ['src/**/*.startup.test.ts'],
        },
      },
      {
        extends: true,
        test: {
          ...sharedTest,
          name: 'checks',
          include: ['src/exercises/**/checks.test.tsx', 'src/capstone/**/checks.test.tsx'],
          testTimeout: 120_000,
          hookTimeout: 30_000,
        },
      },
      {
        extends: true,
        test: {
          ...sharedTest,
          name: 'solutions',
          include: ['src/exercises/**/solution.test.tsx', 'src/capstone/**/solution.test.tsx'],
          testTimeout: 120_000,
          hookTimeout: 30_000,
        },
      },
    ],
  },
});
