/**
 * npm run reset <id>            (asks first)
 * npm run reset <id> -- --yes   (no question)
 *
 * Restores <exercise>/problem/ to the original slow version from the first
 * ref that exists: upstream/main, origin/main, main.
 */
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { findExercise, ROOT, unknownExerciseMessage } from './lib/exercises.ts';
import { bold, cyan, dim, green, red, yellow } from './lib/output.ts';

const REFS = ['upstream/main', 'origin/main', 'main'];

function git(args: string[]) {
  const result = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  return { ok: result.status === 0 && !result.error, stdout: (result.stdout ?? '').trim(), stderr: (result.stderr ?? '').trim() };
}

function noGitHelp(reason: string) {
  console.log(`${yellow(reason)}

To get the original version back without git:
  - Online editor (StackBlitz, …): open the original project link again in a new tab,
    or use the editor's file history to undo your changes.
  - Locally: download the repository again, or copy problem/ from GitHub.`);
}

const args = process.argv.slice(2);
const id = args.find((arg) => !arg.startsWith('-'));
const yes = args.includes('--yes') || args.includes('-y');

if (!id) {
  console.log(`Usage: npm run reset <id>   e.g. ${cyan('npm run reset 2a')}`);
  process.exit(1);
}

const exercise = findExercise(id);
if (!exercise) {
  console.error(red(unknownExerciseMessage(id)));
  process.exit(1);
}

const problemPath = `${exercise.relDir}/problem`;

if (!git(['--version']).ok) {
  noGitHelp('git is not available here, so npm run reset cannot restore files.');
  process.exit(1);
}
if (!git(['rev-parse', '--is-inside-work-tree']).ok) {
  noGitHelp('This folder is not a git repository, so npm run reset cannot restore files.');
  process.exit(1);
}

const ref = REFS.find((candidate) => git(['rev-parse', '--verify', '--quiet', `${candidate}^{commit}`]).ok && git(['cat-file', '-e', `${candidate}:${problemPath}`]).ok);
if (!ref) {
  noGitHelp(`None of ${REFS.join(', ')} has ${problemPath}.`);
  process.exit(1);
}

const changed = git(['diff', '--name-status', ref, '--', problemPath]).stdout.split('\n').filter(Boolean);
const untracked = git(['ls-files', '--others', '--exclude-standard', '--', problemPath]).stdout.split('\n').filter(Boolean);

if (changed.length === 0 && untracked.length === 0) {
  console.log(green(`${exercise.id} is already the original version (same as ${ref}). Nothing to do.`));
  process.exit(0);
}

const label: Record<string, string> = { M: 'modified', D: 'deleted ', A: 'added   ' };
console.log(`\n${bold(`Reset ${exercise.id} · ${exercise.title}`)}`);
console.log(dim(`Restores ${problemPath}/ from ${ref}. These changes will be discarded:\n`));
for (const line of changed) {
  const [status, file] = line.split('\t');
  console.log(`  ${yellow(label[status[0]] ?? status)}  ${file}`);
}
for (const file of untracked) console.log(`  ${yellow('new     ')}  ${file} ${dim('(will be deleted)')}`);
console.log('');

if (!yes) {
  if (!process.stdin.isTTY) {
    console.log(`Run again with ${cyan(`npm run reset ${id} -- --yes`)} to confirm.`);
    process.exit(1);
  }
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await prompt.question('Discard these changes? [y/N] ')).trim().toLowerCase();
  prompt.close();
  if (answer !== 'y' && answer !== 'yes') {
    console.log('Nothing changed.');
    process.exit(0);
  }
}

const restore = git(['restore', `--source=${ref}`, '--staged', '--worktree', '--', problemPath]);
if (!restore.ok) {
  console.error(red(`git restore failed: ${restore.stderr}`));
  process.exit(1);
}
if (untracked.length > 0) {
  const clean = git(['clean', '-f', '--', ...untracked]);
  if (!clean.ok) {
    console.error(red(`Could not delete new files: ${clean.stderr}`));
    process.exit(1);
  }
}
console.log(green(`✓ ${exercise.id} is back to the original slow version.`));
