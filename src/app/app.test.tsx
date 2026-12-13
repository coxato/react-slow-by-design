import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { hudBridge } from '@shared/hud/bridge';
import { Hud } from '@shared/hud/Hud';
import { renderHighlighter } from '@shared/hud/highlight/highlighter';
import { perfRegistry } from '@shared/perf/registry';
import { App } from './App';
import { exercises } from './catalog';

/** Renders the app at `url` and waits until the exercise version has loaded and mounted. */
async function renderAt(url: string, { waitForRun = true } = {}) {
  const runBefore = hudBridge.getState().runId;
  const view = render(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  );
  if (waitForRun) await waitFor(() => expect(hudBridge.getState().runId).toBeGreaterThan(runBefore));
  return view;
}

describe('app shell', () => {
  const exercise = exercises.find((entry) => entry.solutions.length > 0);
  if (!exercise) throw new Error('No exercise with solutions');
  const solution = exercise.solutions[0];

  it('opens an exercise directly by URL, with a solution selected', async () => {
    await renderAt(`/exercises/${exercise.meta.id}?v=${solution.version}`);
    expect(await screen.findByText(`Showing solution 1: ${solution.meta.title}`)).toBeInTheDocument();
    await waitFor(() => expect(hudBridge.getState().exercise?.currentVersion).toBe(solution.version));
    expect(hudBridge.getState().exercise?.versions.map((item) => item.version)).toEqual([
      'problem',
      ...exercise.solutions.map((item) => item.version),
    ]);
    expect(await screen.findByRole('complementary', { name: 'Instructions' })).toBeInTheDocument();
  });

  it('renders README tables and keeps hints collapsed', async () => {
    await renderAt(`/exercises/${exercise.meta.id}`);
    const panel = await screen.findByRole('complementary', { name: 'Instructions' });
    // "Your goal" is a GFM table: it must render as a table, not as pipe text.
    await waitFor(() => expect(panel.querySelector('table')).not.toBeNull());
    expect(panel.textContent).not.toContain('| --- |');
    for (const details of panel.querySelectorAll('details')) expect(details.open).toBe(false);
    // The task card says where to edit and how to check.
    const task = screen.getByRole('region', { name: 'Your task' });
    expect(task).toHaveTextContent(`${exercise.dir.replace(/^\//, '')}/problem/`);
    expect(task).toHaveTextContent(`npm run check ${exercise.meta.id}`);
    // Step 1 is the exercise's own "try it" (rendered without the Markdown marks).
    expect(task).toHaveTextContent(`Try it: ${exercise.meta.tryIt.replace(/\*\*|`/g, '')}`);
  });

  it('keeps page re-renders (instructions panel, Done, theme) out of the exercise render counts', async () => {
    await renderAt('/exercises/1a');
    await screen.findAllByTestId('product-row', {}, { timeout: 10_000 });
    const before = perfRegistry.snapshot().commits;
    fireEvent.click(screen.getByRole('button', { name: 'Hide instructions' }));
    fireEvent.click(screen.getByRole('button', { name: 'Show instructions' }));
    const done = screen.getByRole('switch', { name: 'Done' });
    fireEvent.click(done);
    expect(done).toBeChecked();
    fireEvent.click(done);
    const theme = screen.getByRole('switch', { name: 'Dark theme' });
    fireEvent.click(theme);
    fireEvent.click(theme);
    expect(perfRegistry.snapshot().commits).toEqual(before);
  });

  it('falls back to the problem for an unknown version', async () => {
    await renderAt(`/exercises/${exercise.meta.id}?v=solution:does-not-exist`);
    await waitFor(() => expect(hudBridge.getState().exercise?.currentVersion).toBe('problem'));
  });

  it('shows a friendly page for an unknown exercise', async () => {
    await renderAt('/exercises/9z', { waitForRun: false });
    expect(screen.getByText('There is no exercise "9z".')).toBeInTheDocument();
  });

  it('HUD: asks once before showing a solution, then switches', () => {
    const selected: string[] = [];
    hudBridge.setExercise(
      {
        id: 'test-1',
        title: 'Test',
        versions: [
          { version: 'problem', label: 'Problem' },
          { version: 'solution:a', label: 'Approach A' },
        ],
        currentVersion: 'problem',
        defaultApi: { latencyMs: 0, errorRate: 0 },
      },
      (version) => selected.push(version),
    );
    render(<Hud />);
    // Solution names are spoilers: hidden until the learner agrees.
    expect(screen.queryByText('Approach A')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'Solution 1 (hidden)' }));
    expect(screen.getByText('Show a solution? You can keep trying first.')).toBeInTheDocument();
    expect(selected).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'Show solution' }));
    expect(selected).toEqual(['solution:a']);
    expect(screen.getByText('Approach A')).toBeInTheDocument();
    // Remembered: no question the second time.
    fireEvent.click(screen.getByRole('radio', { name: 'Solution 1: Approach A' }));
    expect(selected).toEqual(['solution:a', 'solution:a']);
    expect(screen.getByRole('radio', { name: 'Your code (problem)' })).toHaveAttribute('aria-checked', 'true');
    hudBridge.setExercise(null, null);
  });

  it('HUD: says clearly when a solution is running, with a way back', () => {
    const selected: string[] = [];
    hudBridge.setExercise(
      {
        id: 'test-2',
        title: 'Test',
        versions: [
          { version: 'problem', label: 'Problem' },
          { version: 'solution:a', label: 'Approach A' },
          { version: 'solution:b', label: 'Approach B' },
        ],
        currentVersion: 'solution:b',
        defaultApi: { latencyMs: 0, errorRate: 0 },
      },
      (version) => selected.push(version),
    );
    localStorage.setItem('rsbd:solution-consent:test-2', 'true');
    render(<Hud />);
    expect(screen.getByRole('radio', { name: 'Solution 2: Approach B' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Showing solution 2, not your code.');
    fireEvent.click(screen.getByRole('button', { name: 'Back to your code' }));
    expect(selected).toEqual(['problem']);
    hudBridge.setExercise(null, null);
  });

  it('HUD: hidden outside an exercise (home page, not found)', () => {
    hudBridge.setExercise(null, null);
    const { container } = render(<Hud />);
    expect(container).toBeEmptyDOMElement();
  });

  it('HUD: Highlight renders is off by default and toggles the highlighter', () => {
    hudBridge.setExercise(
      { id: 'test-3', title: 'Test', versions: [{ version: 'problem', label: 'Problem' }], currentVersion: 'problem', defaultApi: { latencyMs: 0, errorRate: 0 } },
      () => {},
    );
    const view = render(<Hud />);
    const toggle = screen.getByRole('switch', { name: 'Highlight renders' });
    expect(toggle).not.toBeChecked();
    expect(renderHighlighter.isEnabled()).toBe(false);
    fireEvent.click(toggle);
    expect(renderHighlighter.isEnabled()).toBe(true);
    fireEvent.click(toggle);
    expect(renderHighlighter.isEnabled()).toBe(false);

    // Leaving the exercise hides the HUD and turns highlighting off.
    fireEvent.click(toggle);
    act(() => hudBridge.setExercise(null, null));
    expect(renderHighlighter.isEnabled()).toBe(false);
    expect(view.container).toBeEmptyDOMElement();
  });
});
