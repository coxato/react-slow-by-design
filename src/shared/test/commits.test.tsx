import { act, screen } from '@testing-library/react';
import { memo, useDeferredValue, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { useRenderTracker } from '../perf';
import { onCommit } from './commits';
import { renderExercise } from './renderExercise';

const Slow = memo(function Slow({ text }: { text: string }) {
  useRenderTracker('Slow');
  return <p data-testid="slow">{text}</p>;
});

function Field() {
  useRenderTracker('Field');
  const [text, setText] = useState('');
  return (
    <>
      <input aria-label="Text" value={text} onChange={(event) => setText(event.target.value)} />
      <Slow text={text} />
    </>
  );
}

function DeferredField() {
  useRenderTracker('Field');
  const [text, setText] = useState('');
  const deferredText = useDeferredValue(text);
  return (
    <>
      <input aria-label="Text" value={text} onChange={(event) => setText(event.target.value)} />
      <Slow text={deferredText} />
    </>
  );
}

describe('onCommit', () => {
  it('reports what committed together, with the DOM of that commit', async () => {
    const commits: { names: readonly string[]; slow: string | null }[] = [];
    const { user } = await renderExercise(async () => ({ default: Field }));
    const stop = onCommit((names) => commits.push({ names, slow: screen.getByTestId('slow').textContent }));
    await user.type(screen.getByLabelText('Text'), 'ab');
    stop();
    expect(commits).toEqual([
      { names: ['Slow', 'Field'], slow: 'a' },
      { names: ['Slow', 'Field'], slow: 'ab' },
    ]);
  });

  it('sees a deferred render as a separate, later commit', async () => {
    const commits: (readonly string[])[] = [];
    const { user } = await renderExercise(async () => ({ default: DeferredField }));
    const stop = onCommit((names) => commits.push(names));
    await user.type(screen.getByLabelText('Text'), 'a');
    stop();
    expect(commits).toEqual([['Field'], ['Slow', 'Field']]);
  });

  it('stops listening', async () => {
    const { user } = await renderExercise(async () => ({ default: Field }));
    let count = 0;
    const stop = onCommit(() => count++);
    stop();
    await user.type(screen.getByLabelText('Text'), 'a');
    await act(async () => {});
    expect(count).toBe(0);
  });
});
