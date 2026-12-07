import { act, fireEvent, render, screen } from '@testing-library/react';
import { memo, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { collectRenderedComponents, type FiberRoot } from './fiber';

/** The FiberRoot React keeps on a createRoot container (the same object the DevTools hook receives). */
function fiberRootOf(container: Element): FiberRoot {
  const key = Object.keys(container).find((name) => name.startsWith('__reactContainer$'));
  if (!key) throw new Error('Not a React root container');
  return (container as unknown as Record<string, { stateNode: FiberRoot }>)[key].stateNode;
}

function renderedNames(container: Element): string[] {
  return collectRenderedComponents(fiberRootOf(container))
    .map((component) => component.name)
    .sort();
}

const ITEMS = ['a', 'b', 'c'];

function Row({ label }: { label: string }) {
  return <li>{label}</li>;
}
const MemoRow = memo(Row);

function List({ items, memoized }: { items: string[]; memoized: boolean }) {
  return <ul>{items.map((item) => (memoized ? <MemoRow key={item} label={item} /> : <Row key={item} label={item} />))}</ul>;
}
const MemoList = memo(List);

function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Count {count}</button>;
}

function Page({ memoized }: { memoized: boolean }) {
  const [text, setText] = useState('');
  const ListComponent = memoized ? MemoList : List;
  return (
    <div>
      <input aria-label="Text" value={text} onChange={(event) => setText(event.target.value)} />
      <ListComponent items={ITEMS} memoized={memoized} />
      <Counter />
    </div>
  );
}

describe('collectRenderedComponents (real React fibers)', () => {
  it('reports every component on mount', () => {
    const { container } = render(<Page memoized={false} />);
    expect(renderedNames(container)).toEqual(['Counter', 'List', 'Page', 'Row', 'Row', 'Row']);
  });

  it('reports the whole subtree when a parent state changes', () => {
    const { container } = render(<Page memoized={false} />);
    fireEvent.change(screen.getByLabelText('Text'), { target: { value: 'x' } });
    expect(renderedNames(container)).toEqual(['Counter', 'List', 'Page', 'Row', 'Row', 'Row']);
  });

  it('skips memoized subtrees that did not render', () => {
    const { container } = render(<Page memoized />);
    fireEvent.change(screen.getByLabelText('Text'), { target: { value: 'x' } });
    expect(renderedNames(container)).toEqual(['Counter', 'Page']);
  });

  it('reports only the component whose own state changed', () => {
    const { container } = render(<Page memoized={false} />);
    fireEvent.click(screen.getByRole('button'));
    expect(renderedNames(container)).toEqual(['Counter']);
  });

  it('points at the outermost DOM elements of each component', () => {
    const { container } = render(<Page memoized={false} />);
    fireEvent.click(screen.getByRole('button'));
    const [counter] = collectRenderedComponents(fiberRootOf(container));
    expect(counter.elements).toEqual([screen.getByRole('button')]);
  });
});

describe('render highlighter', () => {
  afterEach(() => {
    vi.resetModules();
  });

  async function freshHighlighter() {
    vi.resetModules();
    return import('./highlighter');
  }

  it('creates a DevTools-compatible hook, or wraps the existing one', async () => {
    const { installRenderHighlighter } = await freshHighlighter();
    const bare = {} as Window & { __REACT_DEVTOOLS_GLOBAL_HOOK__?: Record<string, unknown> };
    installRenderHighlighter(bare);
    const hook = bare.__REACT_DEVTOOLS_GLOBAL_HOOK__!;
    expect(hook.supportsFiber).toBe(true);
    expect(typeof hook.inject).toBe('function');
    expect(typeof hook.onCommitFiberRoot).toBe('function');

    const { installRenderHighlighter: installAgain } = await freshHighlighter();
    const previous = vi.fn();
    const existing = { __REACT_DEVTOOLS_GLOBAL_HOOK__: { supportsFiber: true, onCommitFiberRoot: previous } } as unknown as Window;
    installAgain(existing);
    const root = { current: { child: null, alternate: null }, containerInfo: null };
    (existing as unknown as { __REACT_DEVTOOLS_GLOBAL_HOOK__: { onCommitFiberRoot: (...args: unknown[]) => void } }).__REACT_DEVTOOLS_GLOBAL_HOOK__.onCommitFiberRoot(1, root, 'p');
    expect(previous).toHaveBeenCalledWith(1, root, 'p');
  });

  it('outlines rendered elements only while enabled, and counts repeats', async () => {
    const { handleCommit, renderHighlighter } = await freshHighlighter();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const { container } = render(<Page memoized={false} />);
    const root = fiberRootOf(container);

    fireEvent.click(screen.getByRole('button'));
    handleCommit(root);
    expect(renderHighlighter.outlined()).toEqual([]);

    renderHighlighter.setEnabled(true);
    fireEvent.click(screen.getByRole('button'));
    handleCommit(root);
    fireEvent.click(screen.getByRole('button'));
    handleCommit(root);
    expect(renderHighlighter.outlined()).toEqual([{ element: screen.getByRole('button'), name: 'Counter', count: 2 }]);

    renderHighlighter.setEnabled(false);
    expect(renderHighlighter.outlined()).toEqual([]);
    expect(document.querySelector('canvas[data-render-highlights]')).toBeNull();
  });

  it('ignores the HUD root', async () => {
    const { handleCommit, renderHighlighter } = await freshHighlighter();
    const hudContainer = document.createElement('div');
    hudContainer.id = 'perf-hud-root';
    document.body.appendChild(hudContainer);
    render(<Counter />, { container: hudContainer });
    renderHighlighter.setEnabled(true);
    act(() => fireEvent.click(screen.getByRole('button')));
    handleCommit(fiberRootOf(hudContainer));
    expect(renderHighlighter.outlined()).toEqual([]);
    renderHighlighter.setEnabled(false);
    hudContainer.remove();
  });
});
