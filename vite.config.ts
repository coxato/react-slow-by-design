/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';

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

const sharedTest = {
  environment: 'jsdom',
  setupFiles: ['./src/shared/test/setup.ts'],
  css: { modules: { classNameStrategy: 'non-scoped' as const } },
};

export default defineConfig({
  base,
  plugins: [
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
          testTimeout: 30_000,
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
