/**
 * npm run check <id>   → runs the exercise's checks against your code in problem/
 * npm run check all  → your progress: ✓/✗ for every exercise
 */
import path from 'node:path';
import { findExercise, listExercises, unknownExerciseMessage } from './lib/exercises.ts';
import { bold, cyan, dim, green, pad, red, yellow } from './lib/output.ts';
import { runTests, type FileResult } from './lib/run-tests.ts';

function checksFile(dir: string) {
  return path.join(dir, 'checks.test.tsx');
}

function printUsage() {
  console.log(`Usage:
  npm run check <id>     Check one exercise, e.g. ${cyan('npm run check 2a')}
  npm run check all    Show your progress on every exercise`);
}

function summarize(result: FileResult) {
  const passed = result.cases.filter((testCase) => testCase.state === 'passed').length;
  return { passed, total: result.cases.length, ok: result.ok && result.fileErrors.length === 0 };
}

async function checkOne(id: string): Promise<number> {
  const exercise = findExercise(id);
  if (!exercise) {
    console.error(red(unknownExerciseMessage(id)));
    return 1;
  }
  console.log(`\n${bold(`${exercise.id} · ${exercise.title}`)}\n${dim('Running the checks against problem/ …')}\n`);
  const [result] = await runTests([checksFile(exercise.dir)], ['checks']);
  if (!result) {
    console.error(red(`No checks ran for ${exercise.relDir}/checks.test.tsx.`));
    console.error(`See Vitest's own output with: ${cyan(`npx vitest run --project checks ${exercise.relDir}`)}`);
    return 1;
  }

  for (const error of result.fileErrors) {
    console.log(`  ${red('✗')} ${error}`);
  }
  for (const testCase of result.cases) {
    if (testCase.state === 'passed') {
      console.log(`  ${green('✓')} ${testCase.name}`);
    } else if (testCase.state === 'failed') {
      console.log(`  ${red('✗')} ${testCase.name}`);
      for (const message of testCase.messages) console.log(`      ${yellow(message)}`);
      if (!testCase.goalErrorsOnly) {
        console.log(dim(`      (Unexpected error. Full output: npx vitest run --project checks ${exercise.relDir})`));
      }
    } else {
      console.log(`  ${dim('–')} ${testCase.name} ${dim(`(${testCase.state})`)}`);
    }
  }

  const { passed, total, ok } = summarize(result);
  console.log('');
  if (ok) {
    console.log(green(bold(`🎉 All ${total} goals reached. Nice work!`)));
    console.log('Compare with the reference solutions: in the HUD, under Running.\n');
    return 0;
  }
  console.log(`${bold(`${passed} of ${total} goals reached.`)} Keep going! The README has hints (collapsed) when you need them.\n`);
  return 1;
}

async function checkAll(): Promise<number> {
  const exercises = listExercises();
  console.log(`\n${bold('Your progress')}\n${dim(`Running the checks of ${exercises.length} exercises against problem/ …`)}\n`);
  const results = await runTests(
    exercises.map((exercise) => checksFile(exercise.dir)),
    ['checks'],
  );
  const byFile = new Map(results.map((result) => [result.file, result]));
  const titleWidth = Math.max(...exercises.map((exercise) => exercise.title.length), 8) + 2;

  console.log(`  ${pad(bold('Id'), 10)} ${pad(bold('Exercise'), titleWidth)} ${pad(bold('Goals'), 7)} ${bold('Status')}`);
  let solved = 0;
  for (const exercise of exercises) {
    const result = byFile.get(`${exercise.relDir}/checks.test.tsx`);
    if (!result) {
      console.log(`  ${pad(exercise.id, 10)} ${pad(exercise.title, titleWidth)} ${pad('–', 7)} ${dim('no checks')}`);
      continue;
    }
    const { passed, total, ok } = summarize(result);
    if (ok) solved += 1;
    const goals = exercise.id === 'capstone' ? `${passed}/${total} fixed` : `${passed}/${total}`;
    console.log(`  ${pad(exercise.id, 10)} ${pad(exercise.title, titleWidth)} ${pad(goals, 7)} ${ok ? green('✓') : red('✗')}`);
  }
  console.log(`\n${bold(`${solved} of ${exercises.length} exercises solved.`)}\n`);
  return 0;
}

const args = process.argv.slice(2);
let exitCode: number;
// `npm run check all`, or `npm run check -- --all` (npm keeps flags without `--` for itself).
if (args.includes('all') || args.includes('--all')) {
  exitCode = await checkAll();
} else if (args[0] && !args[0].startsWith('-')) {
  exitCode = await checkOne(args[0]);
} else {
  printUsage();
  exitCode = 1;
}
process.exit(exitCode);
