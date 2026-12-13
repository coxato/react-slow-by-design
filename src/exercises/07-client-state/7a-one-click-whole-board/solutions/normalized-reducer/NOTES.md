# Solution · Plain React: a normalized useReducer

## What changed

- **`board.ts`:** `createInitialState` flattens the draft into `{ columnIds, columns, tasks, memberIds, members }`. A task keeps `assigneeId` instead of a copy of the person.
- **`boardReducer`** handles three actions. Each case copies only the path to the change, for example `{ ...state, tasks: { ...state.tasks, [id]: { ...task, priority: !task.priority } } }`. Every other task, column and person keeps its reference.
- **`SprintBoard`** uses `useReducer(boardReducer, undefined, createInitialState)` and passes `dispatch` down.
- **`Column`** looks up each card's task and assignee and passes them as props.
- **`TaskCard`** is wrapped in `memo`. Its props are the task object, the member object, a string, and `dispatch`, which React keeps stable.

## Why it passes

- `SprintBoard` and the three columns still render on every action. That's fine: they're cheap, and they're not what the checks count.
- `memo` skips a card when every prop is the same object as last time. After a priority click, only one task object is new: **1** commit. After a move, the moved card mounts: **1**. After a rename, only the 30 cards that receive the new member object render: **30**.
- In the problem, `memo` alone could not help: `structuredClone` makes every prop new, and the callbacks were new functions on every render.

## Trade-offs

- ✅ No library. Nothing to learn but the shape and the copy-the-path rule.
- ✅ The reducer is a pure function: easy to test without React.
- ⚠️ Manual copies get verbose as the state grows deeper. Immer (which Redux Toolkit uses) writes them for you.
- ⚠️ The state lives in one component. Distant components need props or a context, and a context value that changes on every action re-renders all its consumers.

## When to choose it

When the state belongs to one screen. Try this before adding a store: if the shape is right, it is often enough.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| `TaskCard` commits: mark one task as priority | 300 | 1 |
| `TaskCard` commits: move one task | 300 | 1 |
| `TaskCard` commits: rename a person with 30 tasks | 300 | 30 |

Counts come from `npm run check 7a`.
