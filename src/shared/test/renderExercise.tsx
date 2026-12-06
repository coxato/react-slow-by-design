import { render, type RenderResult } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { ComponentType } from 'react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { apiConfig, type ApiSettings } from '../api/config';
import { requestLog } from '../api/requestLog';
import { perfRegistry } from '../perf/registry';

export type ExerciseLoader = () => Promise<{ default: ComponentType }>;

export interface RenderExerciseOptions {
  /** Initial URL inside the exercise. Default `/`. */
  path?: string;
  /** API settings for this test (usually the exercise's `meta.api`). */
  api?: Partial<ApiSettings>;
}

export interface RenderExerciseResult extends RenderResult {
  user: UserEvent;
  perf: typeof perfRegistry;
  api: {
    config: typeof apiConfig;
    log: typeof requestLog;
    failNext: (count?: number) => void;
  };
}

/**
 * Renders an exercise root the way the app does (no StrictMode), inside a
 * MemoryRouter. If fake timers are on when you call it, `user` advances them.
 */
export async function renderExercise(load: ExerciseLoader, options: RenderExerciseOptions = {}): Promise<RenderExerciseResult> {
  if (options.api) apiConfig.set(options.api);
  const { default: Exercise } = await load();
  const user = vi.isFakeTimers() ? userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) }) : userEvent.setup();
  const result = render(
    <MemoryRouter initialEntries={[options.path ?? '/']}>
      <Exercise />
    </MemoryRouter>,
  );
  return {
    ...result,
    user,
    perf: perfRegistry,
    api: { config: apiConfig, log: requestLog, failNext: (count = 1) => apiConfig.failNext(count) },
  };
}
