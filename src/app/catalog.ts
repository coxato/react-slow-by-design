import type { ComponentType } from 'react';
import { solutionTexts, type ExerciseMeta, type SolutionMeta, type TranslatedLanguage } from '@shared/exercise';

/**
 * Finds every exercise, solution and README with `import.meta.glob`.
 * Adding an exercise or a solution never requires editing a central list.
 */

type Loader = () => Promise<{ default: ComponentType }>;

const metaModules = import.meta.glob<ExerciseMeta>('/src/exercises/*/*/meta.ts', { eager: true, import: 'default' });
const problemModules = import.meta.glob<{ default: ComponentType }>('/src/exercises/*/*/problem/index.tsx');
const solutionMetaModules = import.meta.glob<SolutionMeta>('/src/exercises/*/*/solutions/*/meta.ts', {
  eager: true,
  import: 'default',
});
const solutionModules = import.meta.glob<{ default: ComponentType }>('/src/exercises/*/*/solutions/*/index.tsx');
// README.md in English, README.es.md (optional) in Spanish.
const readmeModules = import.meta.glob<string>('/src/exercises/*/*/README{,.es}.md', { query: '?raw', import: 'default' });
const moduleReadmes = import.meta.glob<string>('/src/exercises/*/README{,.es}.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** `README.md` for English, `README.es.md` for Spanish. */
export function readmeFileName(language: string): string {
  return language === 'en' ? 'README.md' : `README.${language}.md`;
}

export const PROBLEM_VERSION = 'problem';

export interface SolutionEntry {
  /** Folder name, e.g. `colocate-state`. */
  approach: string;
  /** URL/HUD key, e.g. `solution:colocate-state`. */
  version: string;
  meta: SolutionMeta;
  load: Loader;
}

export interface ExerciseEntry {
  meta: ExerciseMeta;
  /** e.g. `/src/exercises/01-re-renders/1a-typing-rerenders-table` */
  dir: string;
  folderName: string;
  moduleFolderName: string;
  loadProblem: Loader;
  solutions: SolutionEntry[];
  /** The README in `language`, or the English one when it has no translation (`translated: false`). */
  loadReadme: (language: string) => Promise<{ markdown: string; translated: boolean }>;
}

export interface ModuleEntry {
  number: number;
  folderName: string;
  title: string;
  description: string;
  /** From the module's `README.<lang>.md`, when it exists. */
  translations: Partial<Record<TranslatedLanguage, { title: string; description: string }>>;
  exercises: ExerciseEntry[];
}

function dirOf(path: string, suffix: string): string {
  return path.slice(0, -suffix.length);
}

function buildExercises(): ExerciseEntry[] {
  return Object.entries(metaModules)
    .map(([path, meta]) => {
      const dir = dirOf(path, '/meta.ts');
      const parts = dir.split('/');
      const solutions = Object.entries(solutionMetaModules)
        .filter(([solutionPath]) => solutionPath.startsWith(`${dir}/solutions/`))
        .map(([solutionPath, solutionMeta]) => {
          const solutionDir = dirOf(solutionPath, '/meta.ts');
          const approach = solutionDir.split('/').pop() ?? '';
          const load = solutionModules[`${solutionDir}/index.tsx`];
          return { approach, version: `solution:${approach}`, meta: solutionMeta, load };
        })
        .filter((solution): solution is SolutionEntry => Boolean(solution.load))
        .sort((a, b) => (a.meta.order ?? 100) - (b.meta.order ?? 100) || a.approach.localeCompare(b.approach));
      return {
        meta,
        dir,
        folderName: parts[parts.length - 1],
        moduleFolderName: parts[parts.length - 2],
        loadProblem: problemModules[`${dir}/problem/index.tsx`],
        solutions,
        loadReadme: async (language: string) => {
          const translated = language !== 'en' ? readmeModules[`${dir}/${readmeFileName(language)}`] : undefined;
          if (translated) return { markdown: await translated(), translated: true };
          const english = readmeModules[`${dir}/README.md`];
          return { markdown: english ? await english() : '', translated: language === 'en' };
        },
      };
    })
    .filter((entry) => Boolean(entry.loadProblem))
    .sort((a, b) => a.meta.id.localeCompare(b.meta.id));
}

/** `# Module 1 · Re-renders` + first paragraph → title and description. */
function parseModuleReadme(markdown: string): { title: string; description: string } {
  const lines = markdown.split('\n');
  const heading = lines.find((line) => line.startsWith('# ')) ?? '';
  const title = heading.replace(/^#\s+/, '').replace(/^(Module|Módulo)\s+\d+\s*·\s*/, '');
  const start = lines.indexOf(heading) + 1;
  const paragraph: string[] = [];
  for (const line of lines.slice(start)) {
    if (line.trim() === '' && paragraph.length > 0) break;
    if (line.startsWith('#')) break;
    if (line.trim() !== '') paragraph.push(line.trim());
  }
  return { title, description: paragraph.join(' ') };
}

export const exercises: ExerciseEntry[] = buildExercises();

export function findExercise(id: string | undefined): ExerciseEntry | undefined {
  return exercises.find((entry) => entry.meta.id === id);
}

export const modules: ModuleEntry[] = (() => {
  const byFolder = new Map<string, ExerciseEntry[]>();
  for (const exercise of exercises) {
    byFolder.set(exercise.moduleFolderName, [...(byFolder.get(exercise.moduleFolderName) ?? []), exercise]);
  }
  return [...byFolder.entries()]
    .map(([folderName, moduleExercises]) => {
      const readme = moduleReadmes[`/src/exercises/${folderName}/README.md`] ?? '';
      const { title, description } = parseModuleReadme(readme);
      const spanish = moduleReadmes[`/src/exercises/${folderName}/README.es.md`];
      return {
        number: Number.parseInt(folderName, 10),
        folderName,
        title: title || folderName,
        description,
        translations: spanish ? { es: parseModuleReadme(spanish) } : {},
        exercises: moduleExercises,
      };
    })
    .sort((a, b) => a.number - b.number);
})();

/** All versions of an exercise for the HUD switch: problem first, then solutions (titles in `language`). */
export function versionsOf(exercise: ExerciseEntry, language = 'en'): { version: string; label: string }[] {
  return [
    { version: PROBLEM_VERSION, label: 'Problem' },
    ...exercise.solutions.map((solution) => ({ version: solution.version, label: solutionTexts(solution.meta, language).title })),
  ];
}
