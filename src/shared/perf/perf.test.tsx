import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { perfRegistry, simulateWork, trackWork, useRenderTracker, getSimulatedWorkScale } from './index';

function Child() {
  useRenderTracker('Child');
  return null;
}

function Parent() {
  useRenderTracker('Parent');
  const [count, setCount] = useState(0);
  return (
    <div>
      <button onClick={() => setCount(count + 1)}>{count}</button>
      <Child />
    </div>
  );
}

describe('perf instrumentation', () => {
  it('counts committed renders without causing renders', () => {
    render(<Parent />);
    expect(perfRegistry.commits('Parent')).toBe(1);
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('button'));
    expect(perfRegistry.commits('Parent')).toBe(3);
    expect(perfRegistry.commits('Child')).toBe(3);
    expect(perfRegistry.snapshot().commits).toEqual({ Parent: 3, Child: 3 });
  });

  it('counts calls of tracked work and returns its value', () => {
    expect(trackWork('sum', () => 1 + 1)).toBe(2);
    trackWork('sum', () => 0);
    expect(perfRegistry.calls('sum')).toBe(2);
    perfRegistry.reset();
    expect(perfRegistry.calls('sum')).toBe(0);
  });

  it('simulateWork costs nothing in tests', () => {
    expect(getSimulatedWorkScale()).toBe(0);
    const start = performance.now();
    simulateWork(5000);
    expect(performance.now() - start).toBeLessThan(50);
  });
});
