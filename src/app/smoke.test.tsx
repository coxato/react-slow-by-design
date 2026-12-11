/**
 * Smoke tests for every exercise (run by `npm test` and CI):
 * every problem and solution renders, metas are valid, READMEs follow the
 * template, and code never crosses the problem/solutions line.
 */
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { exerciseTexts, validateExerciseMeta } from '@shared/exercise';
import { mockLayout } from '@shared/test';
import { exercises } from './catalog';

const readmes = import.meta.glob<string>('/src/exercises/*/*/README{,.es}.md', { query: '?raw', import: 'default', eager: true });
const notes = import.meta.glob<string>('/src/exercises/*/*/solutions/*/NOTES.md', { query: '?raw', import: 'default', eager: true });
const checkTests = import.meta.glob('/src/exercises/*/*/checks.test.tsx');
const solutionTests = import.meta.glob('/src/exercises/*/*/solutions/*/solution.test.tsx');
const sources = import.meta.glob<string>('/src/exercises/*/*/{problem,solutions}/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const moduleReadmes = import.meta.glob<string>('/src/exercises/*/README{,.es}.md', { query: '?raw', import: 'default', eager: true });

/** The fixed parts of an exercise README (SPEC §6.5), in each language. `README.md` is English; `README.es.md` is optional. */
interface ReadmeTemplate {
  file: string;
  language: 'en' | 'es';
  sections: string[];
  levelLine: RegExp;
  hints: string[];
  spoilers: string[];
  spoilerIntro: string;
  measureMore: string;
  contractList: string;
  contractIntro: string;
  solutionsLine: string;
  moduleHeading: RegExp;
}

const TEMPLATES: ReadmeTemplate[] = [
  {
    file: 'README.md',
    language: 'en',
    sections: [
      'Scenario',
      'Symptom',
      'Your goal',
      'How to measure',
      "Contract (don't change these)",
      "What you'll learn",
      'Helpful to know',
      'Hints',
      'Spoilers',
      'Solutions',
    ],
    levelLine: /^> ⏱ \d+ min · [🟢🟡🔴] (Beginner|Intermediate|Advanced) · /u,
    hints: ['Hint 1 · Where to look', 'Hint 2 · The cause', 'Hint 3 · The direction'],
    spoilers: ['🧰 Tools & approaches', '⚖️ When NOT to use them', '📚 Further reading'],
    spoilerIntro: '> Try first! These sections name the tools and techniques.',
    measureMore: 'Optional · More ways to measure',
    contractList: 'What the checks rely on',
    contractIntro:
      'The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.',
    solutionsLine:
      'In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).',
    moduleHeading: /^# Module \d+ · .+/,
  },
  {
    file: 'README.es.md',
    language: 'es',
    sections: [
      'Contexto',
      'Síntoma',
      'Tu objetivo',
      'Cómo medir',
      'Contrato (no lo cambies)',
      'Qué aprenderás',
      'Conviene saber',
      'Pistas',
      'Spoilers',
      'Soluciones',
    ],
    levelLine: /^> ⏱ \d+ min · [🟢🟡🔴] (Principiante|Intermedio|Avanzado) · /u,
    hints: ['Pista 1 · Dónde mirar', 'Pista 2 · La causa', 'Pista 3 · Por dónde ir'],
    spoilers: ['🧰 Herramientas y enfoques', '⚖️ Cuándo NO usarlas', '📚 Para leer más'],
    spoilerIntro: '> ¡Inténtalo primero! Estas secciones nombran las herramientas y técnicas.',
    measureMore: 'Opcional · Más formas de medir',
    contractList: 'En qué se basan las comprobaciones',
    contractIntro:
      'Las comprobaciones dependen de unos pocos nombres del código. Cada uno lleva al lado un comentario `Keep:`. Todo lo demás puedes cambiarlo.',
    solutionsLine:
      'En el HUD, en **En ejecución**, elige una solución de referencia para ejecutarla en lugar de tu código. O abre `solutions/` (cada una tiene un NOTES.md, en inglés).',
    moduleHeading: /^# Módulo \d+ · .+/,
  },
];
const ENGLISH = TEMPLATES[0];
/** "How to measure" shows one short paragraph; the rest goes in the optional block. */
const MEASURE_MAX_CHARS = 400;
/** Code the checks or the HUD rely on. Each one needs a `Keep:` comment on its line or just above. */
const CONTRACT_CODE = /useRenderTracker\(|trackWork\(|data-testid=|^export default/;

function section(markdown: string, heading: string, next: string): string {
  const start = markdown.indexOf(`\n## ${heading}\n`);
  const end = markdown.indexOf(`\n## ${next}\n`, start + 1);
  return markdown.slice(start, end === -1 ? undefined : end);
}

/** A section's text without its heading and without its `<details>` blocks. */
function visible(sectionText: string, heading: string): string {
  return sectionText
    .replace(/<details>[\s\S]*?<\/details>/g, '')
    .replace(`## ${heading}`, '')
    .trim();
}

function summaries(markdown: string): string[] {
  return [...markdown.matchAll(/<summary>(.*?)<\/summary>/g)].map((match) => match[1]);
}

it('finds at least one exercise', () => {
  expect(exercises.length).toBeGreaterThan(0);
});

describe.each(exercises.map((exercise) => [exercise.meta.id, exercise] as const))('%s', (_id, exercise) => {
  it('has a valid meta.ts', () => {
    expect(validateExerciseMeta(exercise.meta, exercise.folderName, exercise.moduleFolderName)).toEqual([]);
  });

  it('has checks and at least one solution with meta, NOTES.md and solution.test.tsx', () => {
    expect(checkTests[`${exercise.dir}/checks.test.tsx`]).toBeDefined();
    expect(exercise.solutions.length).toBeGreaterThan(0);
    for (const solution of exercise.solutions) {
      const dir = `${exercise.dir}/solutions/${solution.approach}`;
      expect(solution.meta.title.trim(), `${dir}/meta.ts title`).not.toBe('');
      expect(solution.meta.summary.trim(), `${dir}/meta.ts summary`).not.toBe('');
      expect(notes[`${dir}/NOTES.md`]?.trim(), `${dir}/NOTES.md`).toBeTruthy();
      expect(solutionTests[`${dir}/solution.test.tsx`], `${dir}/solution.test.tsx`).toBeDefined();
    }
  });

  it('has a README.md', () => {
    expect(readmes[`${exercise.dir}/README.md`], 'README.md').toBeDefined();
  });

  it.each(TEMPLATES.map((template) => [template.file, template] as const))(
    '%s follows the template (SPEC §6.5), when it exists',
    (_file, template) => {
      const readme = readmes[`${exercise.dir}/${template.file}`];
      if (readme === undefined) return; // Only README.md is required (checked above).
      if (template.language !== 'en') {
        expect(exercise.meta.translations?.[template.language], `meta.ts translations.${template.language}`).toBeDefined();
      }
      const [heading, contract, learn] = [template.sections[3], template.sections[4], template.sections[5]];
      const lines = readme.split('\n');
      expect(lines[0]).toBe(`# ${exercise.meta.id} · ${exerciseTexts(exercise.meta, template.language).title}`);
      expect(lines[1]).toMatch(template.levelLine);
      const headings = lines.filter((line) => line.startsWith('## ')).map((line) => line.slice(3));
      expect(headings).toEqual(template.sections);

      const hints = section(readme, template.sections[7], template.sections[8]);
      expect(summaries(hints)).toEqual(template.hints);
      const spoilers = section(readme, template.sections[8], template.sections[9]);
      expect(spoilers).toContain(template.spoilerIntro);
      expect(summaries(spoilers)).toEqual(template.spoilers);
      // Everything in the spoiler section, apart from the intro, is collapsed.
      expect(visible(spoilers, template.sections[8]).replace(template.spoilerIntro, '').trim()).toBe('');

      // Short on purpose: learners should start fixing within minutes.
      const measure = section(readme, heading, contract);
      expect(summaries(measure), `${heading}: optional block`).toEqual([template.measureMore]);
      const measureText = visible(measure, heading);
      expect(measureText, `${heading}: one paragraph outside <details>`).not.toMatch(/\n\s*\n/);
      expect(measureText.length, `${heading}: at most ${MEASURE_MAX_CHARS} visible characters`).toBeLessThanOrEqual(MEASURE_MAX_CHARS);
      const contractSection = section(readme, contract, learn);
      expect(summaries(contractSection), `${contract}: collapsed list`).toEqual([template.contractList]);
      expect(visible(contractSection, contract)).toBe(template.contractIntro);

      expect(section(readme, template.sections[9], '\0')).toContain(template.solutionsLine);

      // A translation says the same as the English README: same goals, same contract.
      if (template !== ENGLISH) {
        const english = readmes[`${exercise.dir}/README.md`];
        const goalRows = (markdown: string, from: string, to: string) =>
          section(markdown, from, to)
            .split('\n')
            .filter((line) => line.startsWith('| ')).length;
        const bullets = (markdown: string, from: string, to: string) =>
          section(markdown, from, to)
            .split('\n')
            .filter((line) => line.startsWith('- ')).length;
        expect(goalRows(readme, template.sections[2], heading), 'goal table rows').toBe(
          goalRows(english, ENGLISH.sections[2], ENGLISH.sections[3]),
        );
        expect(bullets(readme, contract, learn), 'contract items').toBe(bullets(english, ENGLISH.sections[4], ENGLISH.sections[5]));
      }
    },
  );

  it('keeps problem and solutions apart, with no lint disables and no StrictMode', () => {
    for (const [path, code] of Object.entries(sources)) {
      if (!path.startsWith(`${exercise.dir}/`)) continue;
      if (path.includes('/solutions/')) expect(code, path).not.toMatch(/from ['"][^'"]*\/problem/);
      if (path.includes('/problem/')) expect(code, path).not.toMatch(/from ['"][^'"]*solutions\//);
      expect(code, path).not.toMatch(/eslint-disable/);
      expect(code, path).not.toMatch(/StrictMode/);
    }
  });

  it('marks every line the checks or the HUD rely on with a `Keep:` comment', () => {
    const unmarked: string[] = [];
    for (const [path, code] of Object.entries(sources)) {
      if (!path.startsWith(`${exercise.dir}/`) || /\/(meta\.ts|solution\.test\.tsx)$/.test(path)) continue;
      const lines = code.split('\n');
      lines.forEach((line, index) => {
        if (!CONTRACT_CODE.test(line)) return;
        const nearby = lines.slice(Math.max(0, index - 2), index + 1).join('\n');
        if (!nearby.includes('Keep:')) unmarked.push(`${path}:${index + 1}  ${line.trim()}`);
      });
    }
    expect(unmarked, 'add a `// Keep: <why>` comment above each of these lines').toEqual([]);
  });

  const versions = [
    { name: 'problem', load: exercise.loadProblem },
    ...exercise.solutions.map((solution) => ({ name: `solution ${solution.approach}`, load: solution.load })),
  ];
  it.each(versions.map((version) => [version.name, version] as const))('%s renders', async (_name, version) => {
    mockLayout({ viewport: { width: 1000, height: 600 }, itemSize: { height: 40 } });
    const { default: Component } = await version.load();
    const { container } = render(
      <MemoryRouter>
        <Component />
      </MemoryRouter>,
    );
    expect(container.innerHTML).not.toBe('');
    // Let the first data load finish, so nothing runs after the test ends.
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
});

it('every module folder has a README with a "# Module N · Title" heading (and "# Módulo N · …" in README.es.md)', () => {
  const folders = new Set(exercises.map((exercise) => exercise.moduleFolderName));
  for (const folder of folders) {
    expect(moduleReadmes[`/src/exercises/${folder}/README.md`], `${folder}/README.md`).toBeDefined();
    for (const template of TEMPLATES) {
      const readme = moduleReadmes[`/src/exercises/${folder}/${template.file}`];
      if (readme !== undefined) expect(readme.split('\n')[0], `${folder}/${template.file}`).toMatch(template.moduleHeading);
    }
  }
});

it('renders the home page with every exercise', () => {
  return import('./HomePage').then(({ HomePage }) => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );
    for (const exercise of exercises) expect(screen.getByText(exercise.meta.title)).toBeInTheDocument();
  });
});
