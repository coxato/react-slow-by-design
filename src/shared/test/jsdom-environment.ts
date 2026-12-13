/**
 * Vitest's own jsdom environment, after the Iterator shim. The shim must run before jsdom loads,
 * which happens when a test worker starts: a setup file would be too late. See iterator-shim.ts.
 */
import './iterator-shim';
import { builtinEnvironments, type Environment } from 'vitest/runtime';

export default { ...builtinEnvironments.jsdom } satisfies Environment;
