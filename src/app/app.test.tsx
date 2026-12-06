import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { hudBridge } from '@shared/hud/bridge';
import { Hud } from '@shared/hud/Hud';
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
    expect(await screen.findByText(`Solution: ${solution.meta.title}`)).toBeInTheDocument();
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
    fireEvent.click(screen.getByRole('radio', { name: 'Approach A' }));
    expect(screen.getByText('Show a solution? You can keep trying first.')).toBeInTheDocument();
    expect(selected).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'Show solution' }));
    expect(selected).toEqual(['solution:a']);
    // Remembered: no question the second time.
    fireEvent.click(screen.getByRole('radio', { name: 'Approach A' }));
    expect(selected).toEqual(['solution:a', 'solution:a']);
    hudBridge.setExercise(null, null);
  });
});
