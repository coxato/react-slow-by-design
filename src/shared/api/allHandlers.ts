import type { HttpHandler } from 'msw/http';
import { sharedHandlers } from './handlers';

/**
 * Exercise-specific endpoints, found automatically (no central registry).
 * An exercise's `handlers.ts` exports `handlers`. Use paths no other exercise
 * uses, e.g. `/ex-5b/...`.
 */
const exerciseModules = import.meta.glob<{ handlers?: HttpHandler[] }>(
  ['/src/exercises/*/*/handlers.ts', '/src/capstone/handlers.ts'],
  { eager: true },
);

export function getAllHandlers(): HttpHandler[] {
  const exerciseHandlers = Object.values(exerciseModules).flatMap((module) => module.handlers ?? []);
  return [...exerciseHandlers, ...sharedHandlers];
}
