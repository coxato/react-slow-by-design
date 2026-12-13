# Module 1 · Re-renders

When state changes, React renders the component that owns it and everything below it. Most of the time that is cheap. When "everything below" is a big table or grid, it is not. This module is about finding those renders and choosing the right fix.

## Exercises

| Id | Exercise | Level | Time |
| --- | --- | --- | --- |
| [1a](./1a-typing-rerenders-table/README.md) | Typing re-renders the whole table | 🟢 Beginner | 30 min |
| [1b](./1b-ticking-context/README.md) | A ticking context re-renders the app | 🟡 Intermediate | 40 min |

More exercises in this module are coming soon.

## Key ideas

- A re-render is not a bug. Wasted renders of expensive trees are.
- Measure first: count renders (HUD, React DevTools Profiler) before you change code.
- Where state lives decides what re-renders when it changes.
- Composition (passing elements as `children` or props) can keep a re-render small without any memoization.
- `memo`, `useMemo` and `useCallback` work only when the props really stay the same between renders.
- The React Compiler can add memoization for you, but it does not move state for you.
- Every fix has a cost. Prefer the one that removes the cause over the one that hides it.
