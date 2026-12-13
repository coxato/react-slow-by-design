import { startVitest, type TestCase, type TestModule } from 'vitest/node';
import path from 'node:path';
import { ROOT } from './exercises.ts';

export interface CaseResult {
  name: string;
  state: 'passed' | 'failed' | 'skipped' | 'pending';
  /** First line of each error, e.g. "ProductRow commits while typing: 20000 (goal: 0)". */
  messages: string[];
  /** True when every error is a GoalError (a measured-vs-goal message). */
  goalErrorsOnly: boolean;
}

export interface FileResult {
  /** Path relative to the repo root. */
  file: string;
  ok: boolean;
  cases: CaseResult[];
  /** Errors outside any test (import errors, crashes in hooks…). */
  fileErrors: string[];
}

function firstLine(message: string | undefined): string {
  return (message ?? 'Unknown error').split('\n')[0].trim();
}

function caseResult(testCase: TestCase): CaseResult {
  const result = testCase.result();
  const errors = result.state === 'failed' ? (result.errors ?? []) : [];
  return {
    name: testCase.name,
    state: result.state,
    messages: errors.map((error) => firstLine(error.message)),
    goalErrorsOnly: errors.length > 0 && errors.every((error) => error.name === 'GoalError'),
  };
}

function fileResult(module: TestModule): FileResult {
  const cases = [...module.children.allTests()].map(caseResult);
  const fileErrors = module.errors().map((error) => firstLine(error.message));
  return {
    file: path.relative(ROOT, module.moduleId).split(path.sep).join('/'),
    ok: module.ok(),
    cases,
    fileErrors,
  };
}

/** First line of the error and of each `cause` below it, e.g. "Failed to start worker ← <why>". */
function errorText(error: unknown): string {
  const lines: string[] = [];
  let current: unknown = error;
  // Errors from a worker arrive serialized: plain objects with `message` and `cause`, not Error instances.
  while (current !== undefined && current !== null && lines.length < 5) {
    const record = typeof current === 'object' ? (current as { message?: unknown; cause?: unknown }) : undefined;
    lines.push(firstLine(typeof record?.message === 'string' ? record.message : JSON.stringify(current)));
    current = record?.cause;
  }
  return lines.join('\n    ← ');
}

async function runOnce(files: string[], projects: string[]) {
  const silentReporter = {};
  const vitest = await startVitest(files, {
    run: true,
    watch: false,
    project: projects,
    reporters: [silentReporter],
    passWithNoTests: true,
  });
  const results = vitest.state.getTestModules().map(fileResult);
  // Errors outside any test file, e.g. a worker that could not start.
  const errors = vitest.state.getUnhandledErrors().map(errorText);
  await vitest.close();
  return { results, errors };
}

/**
 * Runs test files with Vitest (quietly) and returns structured results.
 * `projects`: Vitest project names from vite.config.ts (`checks`, `solutions`).
 *
 * When no test file runs at all because Vitest's workers could not start, Vitest reports it only
 * as an "unhandled error", which the quiet reporter hides: print those errors and their causes.
 */
export async function runTests(files: string[], projects: string[]): Promise<FileResult[]> {
  const run = await runOnce(files, projects);
  if (run.results.length === 0) {
    for (const error of run.errors) console.error(`Vitest: ${error}`);
    if (run.errors.length > 0) console.error(`(Node ${process.version})`);
  }
  return run.results.sort((a, b) => a.file.localeCompare(b.file));
}
