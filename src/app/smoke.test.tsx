/**
 * Smoke tests for every exercise (run by `npm test` and CI):
 * every problem and solution renders, metas are valid, READMEs follow the
 * template, and code never crosses the problem/solutions line.
 */
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { validateExerciseMeta } from '@shared/exercise';
import { mockLayout } from '@shared/test';
import { exercises } from './catalog';

const readmes = import.meta.glob<string>('/src/exercises/*/*/README.md', { query: '?raw', import: 'default', eager: true });
const notes = import.meta.glob<string>('/src/exercises/*/*/solutions/*/NOTES.md', { query: '?raw', import: 'default', eager: true });
const checkTests = import.meta.glob('/src/exercises/*/*/checks.test.tsx');
const solutionTests = import.meta.glob('/src/exercises/*/*/solutions/*/solution.test.tsx');
const sources = import.meta.glob<string>('/src/exercises/*/*/{problem,solutions}/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const moduleReadmes = import.meta.glob<string>('/src/exercises/*/README.md', { query: '?raw', import: 'default', eager: true });

const README_SECTIONS = [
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
];
const HINTS = ['Hint 1 · Where to look', 'Hint 2 · The cause', 'Hint 3 · The direction'];
const SPOILERS = ['🧰 Tools & approaches', '⚖️ When NOT to use them', '📚 Further reading'];
const MEASURE_MORE = 'Optional · More ways to measure';
const CONTRACT_LIST = 'What the checks rely on';
const CONTRACT_INTRO =
  'The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.';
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

  it('has a README that follows the template (SPEC §6.5)', () => {
    const readme = readmes[`${exercise.dir}/README.md`];
    expect(readme, 'README.md').toBeDefined();
    const lines = readme.split('\n');
    expect(lines[0]).toBe(`# ${exercise.meta.id} · ${exercise.meta.title}`);
    expect(lines[1]).toMatch(/^> ⏱ \d+ min · [🟢🟡🔴] (Beginner|Intermediate|Advanced) · /u);
    const headings = lines.filter((line) => line.startsWith('## ')).map((line) => line.slice(3));
    expect(headings).toEqual(README_SECTIONS);

    const hints = section(readme, 'Hints', 'Spoilers');
    expect(summaries(hints)).toEqual(HINTS);
    const spoilers = section(readme, 'Spoilers', 'Solutions');
    expect(spoilers).toContain('> Try first! These sections name the tools and techniques.');
    expect(summaries(spoilers)).toEqual(SPOILERS);
    // Everything in the spoiler and hint sections, apart from the intro, is collapsed.
    const outside = spoilers
      .replace(/<details>[\s\S]*?<\/details>/g, '')
      .replace('## Spoilers', '')
      .replace('> Try first! These sections name the tools and techniques.', '')
      .trim();
    expect(outside).toBe('');

    // Short on purpose: learners should start fixing within minutes.
    const measure = section(readme, 'How to measure', "Contract (don't change these)");
    expect(summaries(measure), 'How to measure: optional block').toEqual([MEASURE_MORE]);
    const measureText = visible(measure, 'How to measure');
    expect(measureText, 'How to measure: one paragraph outside <details>').not.toMatch(/\n\s*\n/);
    expect(measureText.length, `How to measure: at most ${MEASURE_MAX_CHARS} visible characters`).toBeLessThanOrEqual(MEASURE_MAX_CHARS);
    const contract = section(readme, "Contract (don't change these)", "What you'll learn");
    expect(summaries(contract), 'Contract: collapsed list').toEqual([CONTRACT_LIST]);
    expect(visible(contract, "Contract (don't change these)")).toBe(CONTRACT_INTRO);

    expect(section(readme, 'Solutions', '\0')).toContain(
      'In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).',
    );
  });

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

it('every module folder has a README with a "# Module N · Title" heading', () => {
  const folders = new Set(exercises.map((exercise) => exercise.moduleFolderName));
  for (const folder of folders) {
    const readme = moduleReadmes[`/src/exercises/${folder}/README.md`];
    expect(readme, `${folder}/README.md`).toBeDefined();
    expect(readme.split('\n')[0]).toMatch(/^# Module \d+ · .+/);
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
