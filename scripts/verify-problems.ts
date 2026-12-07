/**
 * npm run verify:problems
 *
 * For every exercise:
 * - the problem FAILS its checks, with measured-vs-goal messages (GoalError), and
 * - every solution PASSES the same checks.
 * Exits with 1 when anything is off. Runs in CI.
 */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { listExercises } from './lib/exercises.ts';
import { bold, dim, green, red } from './lib/output.ts';
import { runTests, type FileResult } from './lib/run-tests.ts';

const exercises = listExercises();
const problemFiles = exercises.map((exercise) => path.join(exercise.dir, 'checks.test.tsx'));
const solutionFiles = exercises.flatMap((exercise) =>
  exercise.solutions.map((approach) => path.join(exercise.dir, 'solutions', approach, 'solution.test.tsx')),
);

const issues: string[] = [];
for (const file of [...problemFiles, ...solutionFiles]) {
  if (!existsSync(file)) issues.push(`Missing ${path.relative(process.cwd(), file)}`);
}

console.log(
  `\n${bold('Verifying problems and solutions')}\n${dim(`${problemFiles.length} problems must fail, ${solutionFiles.length} solutions must pass …`)}\n`,
);

const results = await runTests(
  [...problemFiles, ...solutionFiles].filter((file) => existsSync(file)),
  ['checks', 'solutions'],
);
const byFile = new Map<string, FileResult>(results.map((result) => [result.file, result]));

for (const exercise of exercises) {
  const problem = byFile.get(`${exercise.relDir}/checks.test.tsx`);
  if (problem) {
    const failed = problem.cases.filter((testCase) => testCase.state === 'failed');
    const unfriendly = failed.filter((testCase) => !testCase.goalErrorsOnly);
    if (problem.fileErrors.length > 0) {
      issues.push(`${exercise.id} problem: the checks crashed: ${problem.fileErrors.join('; ')}`);
      console.log(`  ${red('✗')} ${exercise.id} problem crashed`);
    } else if (failed.length === 0) {
      issues.push(`${exercise.id} problem: every check passes, but the problem must fail at least one`);
      console.log(`  ${red('✗')} ${exercise.id} problem passes every check`);
    } else if (unfriendly.length > 0) {
      for (const testCase of unfriendly) {
        issues.push(`${exercise.id} problem: "${testCase.name}" fails without a measured-vs-goal message: ${testCase.messages.join('; ')}`);
      }
      console.log(`  ${red('✗')} ${exercise.id} problem fails, but not with measured-vs-goal messages`);
    } else {
      console.log(`  ${green('✓')} ${exercise.id} problem fails ${failed.length}/${problem.cases.length} checks ${dim(`(${failed[0].messages[0]})`)}`);
    }
  }

  for (const approach of exercise.solutions) {
    const solution = byFile.get(`${exercise.relDir}/solutions/${approach}/solution.test.tsx`);
    if (!solution) continue;
    if (solution.ok && solution.fileErrors.length === 0) {
      console.log(`  ${green('✓')} ${exercise.id} solution ${approach} passes ${solution.cases.length}/${solution.cases.length}`);
    } else {
      const failing = solution.cases.filter((testCase) => testCase.state === 'failed');
      for (const testCase of failing) {
        issues.push(`${exercise.id} solution ${approach}: "${testCase.name}" fails: ${testCase.messages.join('; ')}`);
      }
      for (const error of solution.fileErrors) issues.push(`${exercise.id} solution ${approach}: ${error}`);
      console.log(`  ${red('✗')} ${exercise.id} solution ${approach} fails ${failing.length} checks`);
    }
  }
}

if (issues.length > 0) {
  console.log(`\n${red(bold(`${issues.length} problem(s):`))}`);
  for (const issue of issues) console.log(`  - ${issue}`);
  console.log('');
  process.exit(1);
}
console.log(`\n${green(bold('All problems fail and all solutions pass.'))}\n`);
process.exit(0);
