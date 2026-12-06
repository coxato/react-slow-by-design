import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { apiConfig } from '../api/config';
import { db } from '../api/db';
import { requestLog } from '../api/requestLog';
import { perfRegistry } from '../perf/registry';
import { setSimulatedWorkScale } from '../perf/simulateWork';
import { restoreLayoutMocks } from './layout';
import { server } from './server';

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
  server.resetHandlers();
  vi.useRealTimers();
});

afterAll(() => {
  server.close();
});
