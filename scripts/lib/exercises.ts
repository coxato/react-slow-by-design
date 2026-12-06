import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const EXERCISES_DIR = path.join(ROOT, 'src/exercises');
export const CAPSTONE_DIR = path.join(ROOT, 'src/capstone');

export interface ExerciseInfo {
  id: string;
  title: string;
  /** Absolute path of the exercise folder. */
  dir: string;
  /** Path relative to the repo root, with forward slashes. */
  relDir: string;
  folderName: string;
  moduleFolderName: string;
  solutions: string[];
}

function titleFromReadme(dir: string, fallback: string): string {
  const readme = path.join(dir, 'README.md');
  if (!existsSync(readme)) return fallback;
  const heading = readFileSync(readme, 'utf8').split('\n').find((line) => line.startsWith('# ')) ?? '';
  return heading.replace(/^#\s+/, '').replace(/^\S+\s+·\s+/, '') || fallback;
}

function info(dir: string, id: string, moduleFolderName: string): ExerciseInfo {
  const solutionsDir = path.join(dir, 'solutions');
  const solutions = existsSync(solutionsDir)
    ? readdirSync(solutionsDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort()
    : [];
  return {
    id,
    title: titleFromReadme(dir, id),
    dir,
    relDir: path.relative(ROOT, dir).split(path.sep).join('/'),
    folderName: path.basename(dir),
    moduleFolderName,
    solutions,
  };
}

/** Every exercise (and the capstone, if present), sorted by id. */
export function listExercises(): ExerciseInfo[] {
  const result: ExerciseInfo[] = [];
  if (existsSync(EXERCISES_DIR)) {
    for (const moduleEntry of readdirSync(EXERCISES_DIR, { withFileTypes: true })) {
      if (!moduleEntry.isDirectory()) continue;
      const moduleDir = path.join(EXERCISES_DIR, moduleEntry.name);
      for (const entry of readdirSync(moduleDir, { withFileTypes: true })) {
        const match = /^(\d[a-z])-/.exec(entry.name);
        if (entry.isDirectory() && match && existsSync(path.join(moduleDir, entry.name, 'meta.ts'))) {
          result.push(info(path.join(moduleDir, entry.name), match[1], moduleEntry.name));
        }
      }
    }
  }
  result.sort((a, b) => a.id.localeCompare(b.id));
  if (existsSync(path.join(CAPSTONE_DIR, 'meta.ts'))) result.push(info(CAPSTONE_DIR, 'capstone', 'capstone'));
  return result;
}

export function findExercise(id: string): ExerciseInfo | undefined {
  return listExercises().find((exercise) => exercise.id === id.toLowerCase());
}

export function unknownExerciseMessage(id: string): string {
  const ids = listExercises().map((exercise) => exercise.id);
  return `There is no exercise "${id}". Available: ${ids.join(', ') || '(none yet)'}.`;
}
