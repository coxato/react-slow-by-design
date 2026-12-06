import { render, screen } from '@testing-library/react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { mockLayout } from './layout';
import { observeMax } from './observeMax';
import { simulateScroll } from './scroll';
import { expectGoal, GoalError } from './goals';

function VirtualList({ count }: { count: number }) {
  const parentRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 5,
  });
  return (
    <div ref={parentRef} data-testid="list-viewport" style={{ height: 600, overflow: 'auto' }}>
      <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {virtualizer.getVirtualItems().map((item) => (
          <div
            key={item.key}
            data-index={item.index}
            data-testid="row"
            ref={virtualizer.measureElement}
            style={{ position: 'absolute', top: 0, transform: `translateY(${item.start}px)` }}
          >
            Row {item.index}
          </div>
        ))}
      </div>
    </div>
  );
}

describe('mockLayout + simulateScroll', () => {
  it('lets TanStack Virtual render a window of rows and follow scrolling', async () => {
    mockLayout({ viewport: { width: 800, height: 600 }, itemSize: { height: 40 } });
    const rows = observeMax('[data-testid="row"]');
    render(<VirtualList count={10000} />);
    expect(screen.getAllByTestId('row').length).toBeGreaterThan(10);
    await simulateScroll({ target: screen.getByTestId('list-viewport'), to: 5000 * 40 });
    expect(document.querySelector('[data-index="5000"]')).not.toBeNull();
    expect(rows.max).toBeLessThanOrEqual(40);
  });

  it('smooth scrolls with fake timers', async () => {
    const { vi } = await import('vitest');
    vi.useFakeTimers();
    mockLayout({ viewport: { width: 800, height: 600 }, itemSize: { height: 40 } });
    render(<VirtualList count={10000} />);
    await simulateScroll({ target: screen.getByTestId('list-viewport'), to: 2000 * 40, durationMs: 500, intervalMs: 10 });
    expect(document.querySelector('[data-index="2000"]')).not.toBeNull();
  });
});

describe('expectGoal', () => {
  it('prints measured vs goal', () => {
    expect(() => expectGoal('ProductRow commits while typing', 20000).toBe(0)).toThrow(
      new GoalError('ProductRow commits while typing: 20000 (goal: 0)'),
    );
    expect(() => expectGoal('Search requests', 19).toBeAtMost(2)).toThrow('Search requests: 19 (goal: ≤ 2)');
    expect(() => expectGoal('x', 2).toBeAtMost(2)).not.toThrow();
  });
});
