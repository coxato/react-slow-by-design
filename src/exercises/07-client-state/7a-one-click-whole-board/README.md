# 7a · One click re-renders the whole board
> ⏱ 35 min · 🟢 Beginner · ✅ Automated checks

## Scenario

The team plans its sprint on a board drafted in the browser: 300 task cards in three columns, and a **Team** panel on the side. The draft comes from a saved file, nested the way it was saved: columns hold their tasks, and each task holds a copy of the person it's assigned to. The board was written quickly: every change copies the whole draft, changes the copy, and stores it.

## Symptom

Click ☆ on one card: all 300 cards render again. Moving one card to the next column, or renaming one person, does the same. On a slower machine, every click feels sticky.

## Your goal

| Check | Goal | Problem today |
| --- | --- | --- |
| `TaskCard` commits after marking one task as priority | ≤ 1 | 300 |
| `TaskCard` commits after moving one task to the next column | ≤ 1 | 300 |
| `TaskCard` commits after renaming a person with 30 tasks | ≤ 30 | 300 |
| After renaming, every one of their cards shows the new name | yes | yes |

Run `npm run check 7a` to see your numbers.

## How to measure

In the HUD, click **Reset**, then click ☆ on one card. Under **Render commits**, `TaskCard` shows how many cards rendered for that one click. Turn on **Highlight renders** to see them. Do the same for **Move to …** and for **Rename** in the Team panel.

<details>
<summary>Optional · More ways to measure</summary>

- **Profile one click.** In React DevTools → Profiler, record a click on ☆. Every card is in the flame graph, and "Why did this render?" says its props changed.
- **Feel it.** With **4× CPU throttling** in DevTools → Performance, click ☆ on a few cards quickly.

</details>

## Contract (don't change these)

The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.

<details>
<summary>What the checks rely on</summary>

- `problem/index.tsx` default-exports the exercise root.
- Each card calls `useRenderTracker('TaskCard')` and has `data-testid="task-card"` and `data-task-id`.
- In each card: a button named **Priority** (with `aria-pressed`), a button named **Move to <next column>** (not in the last column), and the assignee's name in `data-testid="task-assignee"`.
- Each column is a region named by its heading: **To do**, **In progress**, **Done**.
- In the Team panel: a **Rename <name>** button per person, then a field labelled **New name** and a **Save** button.

</details>

## What you'll learn

- See why a copy of the whole state makes every component think its data changed.
- Choose a shape for client state so one change touches one piece of it.
- Keep one copy of each shared thing, and point to it from everywhere else.
- Compare how different client-state tools handle the same change.

## Helpful to know

- [1a · Typing re-renders the whole table](../../01-re-renders/1a-typing-rerenders-table/README.md) covers why a parent's render renders every child.

## Hints

<details>
<summary>Hint 1 · Where to look</summary>

Read `updateDraft` in `SprintBoard.tsx`. After one click, which task objects are new? Then look at how a card gets its assignee's name, and what renaming a person has to do to the draft.

</details>

<details>
<summary>Hint 2 · The cause</summary>

`structuredClone` makes every task, column and person a new object, so nothing on the board can tell "this didn't change". And the nesting makes a precise update hard: one task is hidden inside a column, and one person is copied into 30 tasks.

</details>

<details>
<summary>Hint 3 · The direction</summary>

Flatten the draft when you load it: tasks by id, people by id, and columns that list task ids. A task keeps its assignee's id, not a copy. Then a change replaces one entry and keeps every other object as it was, and a card can skip rendering when its own task and person are the same objects as before.

</details>

## Spoilers

> Try first! These sections name the tools and techniques.

<details>
<summary>🧰 Tools & approaches</summary>

- **Normalized state:** `{ ids, entities }` tables for tasks, members and columns, with references by id. This is a shape, not a library.
- **Redux Toolkit `createEntityAdapter`:** `setAll` (or `preloadedState`) for the first load, `updateOne` / direct Immer edits for changes, `selectById` in each card. Immer keeps the references of everything you didn't touch.
- **Plain React:** `useReducer` with the same shape. Copy only the path to the change (`{ ...state, tasks: { ...state.tasks, [id]: newTask } }`), and `memo` cards that get stable props (`dispatch` never changes).
- **Zustand:** a store created per mount (`createStore` + `useStore`, shared through context), with one selector per card: `useStore(store, (s) => s.tasks[id])`.

</details>

<details>
<summary>⚖️ When NOT to use them</summary>

- **Small, flat lists don't need it.** A list of 20 items in one component is fine as an array.
- **Not for server data.** When the data comes from the server, TanStack Query's cache already shares it (see 6a). Normalize what the browser owns.
- **Don't add a store just for this.** The plain `useReducer` solution passes the same checks. Reach for Redux or Zustand when many distant components read and change the same data.
- **Don't fix it with `memo` alone.** With a deep copy, every prop is a new object, so `memo` compares and renders anyway.

</details>

<details>
<summary>📚 Further reading</summary>

- Redux: [Normalizing state shape](https://redux.js.org/usage/structuring-reducers/normalizing-state-shape), [`createEntityAdapter`](https://redux-toolkit.js.org/api/createEntityAdapter)
- Zustand: [Initialize state with props](https://zustand.docs.pmnd.rs/guides/initialize-state-with-props) (a store per mount), [Prevent re-renders with `useShallow`](https://zustand.docs.pmnd.rs/guides/prevent-rerenders-with-use-shallow)
- React: [Choosing the state structure](https://react.dev/learn/choosing-the-state-structure) (avoid duplication and deep nesting)

</details>

## Solutions

Please give it a real try first: the struggle is where the learning happens.

In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).
