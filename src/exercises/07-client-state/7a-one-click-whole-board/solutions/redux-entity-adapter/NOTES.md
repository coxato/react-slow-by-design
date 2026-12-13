# Solution · Redux Toolkit: createEntityAdapter

## What changed

- **`store.ts`:** the nested draft is flattened once, in `makeStore`, into three entity slices:
  - `tasks`: `{ id, title, points, priority, assigneeId }`. The task points to its person by id.
  - `members`: one copy of each person.
  - `columns`: `{ id, title, taskIds }`.
  Each is built with `createEntityAdapter`, so the state is `{ ids, entities }` and the selectors (`selectById`, `selectIds`, `selectAll`) come for free.
- **Reducers change one thing:** `priorityToggled` flips one task, `taskMoved` edits two columns' `taskIds`, `memberRenamed` calls `updateOne` on one member. Immer creates new objects only along that path.
- **`index.tsx`:** one store per mount (`useState(makeStore)`) inside a `Provider`.
- **Components select by id:** `SprintBoard` selects the column ids, each `Column` selects its column, each `TaskCard` (`memo`, props `id` and `nextColumnTitle`) selects its task and then its assignee. `TeamPanel` selects member ids; each person selects their name and task count.

## Why it passes

- **Priority:** one task entity is new; `useSelector` in the other 299 cards returns the same object, so they don't render. **1** commit.
- **Move:** only the two columns' `taskIds` change. The moved card mounts in its new column; the others keep their props and their selected task. **1** commit.
- **Rename:** one member entity is new. Only the cards whose `assigneeId` points to it select a new object. **30** commits for 30 tasks. And there's no copy to forget: every card reads the same person.

## Trade-offs

- ✅ The adapter gives the shape, the CRUD helpers and the selectors. Redux DevTools shows each action and the exact diff.
- ✅ Scales to many screens: any component anywhere can select a task by id.
- ⚠️ More files and concepts than the `useReducer` solution: store, slices, provider, typed hooks.
- ⚠️ Selectors that build new arrays or objects (like `selectAll` inside a component) re-render on every action. Select ids, single entities, or numbers. That is the topic of 7b.

## When to choose it

When several distant parts of the app read and change the same client data, or the app already uses Redux. This is the standard shape for a normalized Redux store.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| `TaskCard` commits: mark one task as priority | 300 | 1 |
| `TaskCard` commits: move one task | 300 | 1 |
| `TaskCard` commits: rename a person with 30 tasks | 300 | 30 |

Counts come from `npm run check 7a`.
