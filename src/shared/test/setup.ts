import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { apiConfig } from '../api/config';
import { db } from '../api/db';
import { requestLog } from '../api/requestLog';
import { perfRegistry } from '../perf/registry';
import { setSimulatedWorkScale } from '../perf/simulateWork';
import { resetCommitListeners } from './commits';
import { restoreLayoutMocks } from './layout';
import { server } from './server';

// Testing Library only knows how to advance *Jest* fake timers. Without this
// shim, user-event and waitFor hang when a test uses Vitest's fake timers.
Object.assign(globalThis, {
  jest: { advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms) },
});

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

beforeEach(() => {
  db.reset();
  apiConfig.reset();
  requestLog.clear();
  perfRegistry.reset();
  setSimulatedWorkScale(0);
});

afterEach(() => {
  cleanup();
  restoreLayoutMocks();
  resetCommitListeners();
  server.resetHandlers();
  vi.useRealTimers();
});

afterAll(() => {
  server.close();
});
