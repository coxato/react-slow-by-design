/**
 * Assertions that print "measured vs goal", e.g.
 * `ProductRow commits while typing: 20000 (goal: 0)`.
 * `npm run check` shows these messages as they are.
 */
export class GoalError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GoalError';
  }
}

function fail(label: string, measured: number | string, goal: string): never {
  throw new GoalError(`${label}: ${measured} (goal: ${goal})`);
}

export function expectGoal(label: string, measured: number) {
  return {
    toBe(goal: number) {
      if (measured !== goal) fail(label, measured, String(goal));
    },
    toBeAtMost(goal: number) {
      if (!(measured <= goal)) fail(label, measured, `≤ ${goal}`);
    },
    toBeAtLeast(goal: number) {
      if (!(measured >= goal)) fail(label, measured, `≥ ${goal}`);
    },
    toBeBetween(min: number, max: number) {
      if (!(measured >= min && measured <= max)) fail(label, measured, `${min}–${max}`);
    },
  };
}

/**
 * For behaviour goals that are true or false.
 * `expectBehaviour('Results match the final query', ok, 'results for "wire"', 'results for "wireless headphones"')`
 */
export function expectBehaviour(label: string, ok: boolean, measured: string, goal: string): void {
  if (!ok) fail(label, measured, goal);
}
