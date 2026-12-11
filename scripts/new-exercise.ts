/**
 * npm run new:exercise
 *
 * Creates a new exercise from scripts/templates/exercise. Asks a few
 * questions, or takes them as flags:
 *   npm run new:exercise -- --id 2d --slug slow-autocomplete --title "The autocomplete that lags" \
 *     --summary "…" --try-it "…" --difficulty intermediate --minutes 40 [--module-name input-responsiveness]
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { EXERCISES_DIR, listExercises, ROOT } from './lib/exercises.ts';
import { bold, cyan, green, red } from './lib/output.ts';

const TEMPLATE_DIR = path.join(ROOT, 'scripts/templates/exercise');
const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;
const DIFFICULTY_ICON = { beginner: '🟢', intermediate: '🟡', advanced: '🔴' } as const;
const DIFFICULTY_LABEL = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' } as const;

function flag(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const prompt = process.stdin.isTTY ? createInterface({ input: process.stdin, output: process.stdout }) : null;

async function ask(name: string, question: string, fallback?: string): Promise<string> {
  const given = flag(name);
  if (given !== undefined) return given;
  if (!prompt) {
    if (fallback !== undefined) return fallback;
    throw new Error(`Missing --${name} (no terminal to ask).`);
  }
  const answer = (await prompt.question(`${question}${fallback ? ` (${fallback})` : ''}: `)).trim();
  return answer || fallback || ask(name, question, fallback);
}

function nextFreeId(module: number): string {
  const used = new Set(listExercises().map((exercise) => exercise.id));
  for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
    if (!used.has(`${module}${letter}`)) return `${module}${letter}`;
  }
  throw new Error(`Module ${module} is full.`);
}

function copyTemplate(from: string, to: string, values: Record<string, string>) {
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name.replace(/\.tpl$/, ''));
    if (entry.isDirectory()) {
      mkdirSync(target, { recursive: true });
      copyTemplate(source, target, values);
    } else {
      const content = readFileSync(source, 'utf8').replace(/\{\{(\w+)\}\}/g, (_, key: string) => values[key] ?? `{{${key}}}`);
      writeFileSync(target, content);
    }
  }
}

try {
  console.log(bold('\nNew exercise\n'));
  const id = (await ask('id', 'Exercise id (module number + letter, e.g. 2d)', nextFreeId(1))).toLowerCase();
  if (!/^\d[a-z]$/.test(id)) throw new Error(`"${id}" is not a valid id. Use a module number and a letter, e.g. 2d.`);
  if (listExercises().some((exercise) => exercise.id === id)) throw new Error(`Exercise ${id} already exists.`);
  const module = Number(id[0]);

  const moduleFolders = existsSync(EXERCISES_DIR) ? readdirSync(EXERCISES_DIR).filter((name) => /^\d{2}-/.test(name)) : [];
  let moduleFolder = moduleFolders.find((name) => Number.parseInt(name, 10) === module);
  if (!moduleFolder) {
    const moduleName = await ask('module-name', `Module ${module} is new. Folder name, kebab-case (e.g. server-state)`);
    moduleFolder = `${String(module).padStart(2, '0')}-${moduleName}`;
  }

  const slug = await ask('slug', 'Slug, kebab-case, describes the symptom (e.g. search-floods-server)');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error(`"${slug}" is not kebab-case.`);
  const title = await ask('title', 'Title, the symptom, never the fix');
  const summary = await ask('summary', 'One-sentence summary of the symptom');
  const tryIt = await ask('try-it', 'What to do on the screen to feel it, and which HUD panel to watch');
  const difficulty = (await ask('difficulty', `Difficulty (${DIFFICULTIES.join(' | ')})`, 'intermediate')) as (typeof DIFFICULTIES)[number];
  if (!DIFFICULTIES.includes(difficulty)) throw new Error(`"${difficulty}" is not a difficulty.`);
  const minutes = await ask('minutes', 'Minutes', '40');

  const target = path.join(EXERCISES_DIR, moduleFolder, `${id}-${slug}`);
  if (existsSync(target)) throw new Error(`${path.relative(ROOT, target)} already exists.`);
  mkdirSync(target, { recursive: true });

  const escape = (value: string) => value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  copyTemplate(TEMPLATE_DIR, target, {
    ID: id,
    MODULE: String(module),
    SLUG: slug,
    TITLE: escape(title),
    SUMMARY: escape(summary),
    TRY_IT: escape(tryIt),
    DIFFICULTY: difficulty,
    DIFFICULTY_ICON: DIFFICULTY_ICON[difficulty],
    DIFFICULTY_LABEL: DIFFICULTY_LABEL[difficulty],
    MINUTES: String(Number.parseInt(minutes, 10) || 40),
  });

  const moduleReadme = path.join(EXERCISES_DIR, moduleFolder, 'README.md');
  if (!existsSync(moduleReadme)) {
    writeFileSync(moduleReadme, `# Module ${module} · TODO\n\nTODO: what this module covers.\n\n## Key ideas\n\n- TODO\n`);
  }

  const rel = path.relative(ROOT, target);
  console.log(`\n${green(`✓ Created ${rel}`)}

Next steps:
  1. Build a realistic slow screen in ${cyan(`${rel}/problem/`)}, with a ${cyan('// Keep: <why>')} comment on each line the checks rely on
  2. Write the checks in ${cyan(`${rel}/checks.ts`)}, then ${cyan(`npm run check ${id}`)} must fail
  3. Add solutions in ${cyan(`${rel}/solutions/<approach>/`)} (rename example-approach)
  4. Fill in the README (exact headings, short "How to measure", contract and spoilers collapsed, 3 hints).
     Optional: a Spanish README.es.md plus translations.es in meta.ts (see CONTRIBUTING.md)
  5. ${cyan('npm run verify:problems')} must pass. See CONTRIBUTING.md for the definition of done.
`);
} catch (error) {
  console.error(red(error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
} finally {
  prompt?.close();
}
