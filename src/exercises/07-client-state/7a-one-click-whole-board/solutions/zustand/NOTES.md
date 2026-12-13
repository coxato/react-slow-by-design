# Solution · Zustand: a store per mount, selectors per card

## What changed

- **`board.ts`:** the same flat shape as the `useReducer` solution: `{ columnIds, columns, tasks, memberIds, members }`, with `assigneeId` on each task.
- **`store.ts`:** `createBoardStore()` builds a vanilla Zustand store (`createStore`) with the state and three actions. Each action copies only the path to the change, like a reducer.
- **One store per mount, not a global one.** The usual `create()` makes a module-level store that would survive the HUD's remounts and keep the old board. Here `index.tsx` creates the store in `useState` and shares it through `BoardStoreContext`. `useBoardStore(selector)` wraps Zustand's `useStore(store, selector)`.
- **Components select what they show:** each `TaskCard` (`memo`, props `id` and `nextColumnTitle`) selects `state.tasks[id]`, then `state.members[task.assigneeId]`. Actions are selected too: they never change.

## Why it passes

Zustand re-renders a component only when its selected value changes (`Object.is`). After a priority click, one task object is new: **1** commit. A move changes two columns, and the moved card mounts: **1**. A rename changes one member: the **30** cards that select it render.

## Trade-offs

- ✅ Very little code: no provider tree, no action types, no slices. Actions live next to the state.
- ✅ Selectors work like Redux's, so the same rules apply: select ids, single entities and primitives.
- ⚠️ A selector that returns a new array or object every time (like `Object.values(state.tasks)`) makes `useStore` see a new value on every change. Return existing values or numbers, or wrap the selector in `useShallow`.
- ⚠️ No Immer by default: you write the copies by hand (or add the `immer` middleware).
- ⚠️ Fewer conventions and less tooling than Redux Toolkit. Fine for a team that wants a small store.

## When to choose it

When you want a store shared by distant components, with less ceremony than Redux. A good fit for client state of medium size.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| `TaskCard` commits: mark one task as priority | 300 | 1 |
| `TaskCard` commits: move one task | 300 | 1 |
| `TaskCard` commits: rename a person with 30 tasks | 300 | 30 |

Counts come from `npm run check 7a`.
