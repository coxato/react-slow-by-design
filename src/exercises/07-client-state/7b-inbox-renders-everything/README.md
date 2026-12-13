# 7b · Selecting a message re-renders the whole inbox
> ⏱ 45 min · 🟡 Intermediate · ✅ Automated checks

## Scenario

A mail client keeps its 1,000 messages in a Redux Toolkit store. The team did the reading: messages are stored by id with `createEntityAdapter`, and every change goes through a reducer. The Inbox shows 400 messages, a folder list with unread counts, bulk actions and a reading pane. Yet the app feels heavy.

## Symptom

Tick one checkbox: all 400 rows render, and so does the folder list, though no count changed. Opening one message, or marking a few as read, also renders every row. The browser console has a warning about it.

## Your goal

| Check | Goal | Problem today |
| --- | --- | --- |
| `MessageRow` commits after selecting 3 messages | ≤ 3 | 1,200 |
| `FolderList` commits after selecting 3 messages | 0 | 3 |
| `MessageRow` commits after opening one unread message | ≤ 1 | 400 |
| `FolderList` commits after opening it | ≤ 1 | 1 |
| `MessageRow` commits after marking 3 selected messages as read | ≤ 3 | 400 |
| `FolderList` commits after marking them as read | ≤ 1 | 1 |

The screen must keep working: the status shows "3 selected", the message opens, and the Inbox unread count drops. Run `npm run check 7b` to see your numbers.

## How to measure

In the HUD, click **Reset**, then tick one checkbox. Under **Render commits**, compare `MessageRow` with the number of rows you changed, and check whether `FolderList` moved. Turn on **Highlight renders** to see what renders. Then open a message and try **Mark as read**.

<details>
<summary>Optional · More ways to measure</summary>

- **Read the console.** In development, React Redux warns when a selector returns a different result for the same state. Expand a warning: its stack trace points to the component.
- **Profile one click.** In React DevTools → Profiler, record a checkbox click and check "Why did this render?" on `MessageList` and a few rows.
- **Feel it.** With **4× CPU throttling** in DevTools → Performance, tick several checkboxes quickly.

</details>

## Contract (don't change these)

The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.

<details>
<summary>What the checks rely on</summary>

- `problem/index.tsx` default-exports the exercise root.
- Each row calls `useRenderTracker('MessageRow')`; the folder list calls `useRenderTracker('FolderList')`.
- Each row has `data-testid="message-row"`, `data-email-id` and `data-unread`, a checkbox named **Select <subject>**, and a button named by the subject that opens the message.
- Each folder has `data-testid="folder"` and `data-folder-id`, with its unread count in `data-testid="folder-unread"`.
- A `role="status"` element says **<n> selected**; a **Mark as read** button acts on the selection; a region named **Message** shows the open message's subject as a heading.

</details>

## What you'll learn

- Read a store subscription the way the library does: "did the value I return change?"
- Spot reads that hand back a brand-new value every time, even when nothing changed.
- Decide what each component should read so it renders only when its own part changes.
- Compare how two client-state libraries handle the same reads.

## Helpful to know

- [7a · One click re-renders the whole board](../7a-one-click-whole-board/README.md) covers storing client state by id, which this exercise starts from.

## Hints

<details>
<summary>Hint 1 · Where to look</summary>

Open the browser console: React Redux warns that a selector "returned a different result when called with the same parameters". Expand the warnings to see where they come from. Then read every `useAppSelector` call in `MessageList.tsx` and `FolderList.tsx`, and ask: when I tick one checkbox, does this return the same value as before?

</details>

<details>
<summary>Hint 2 · The cause</summary>

`useSelector` runs your selector after every action and re-renders when the result is a different value (`===`). `filter` returns a new array and the folder counts a new object, every time, so `MessageList` and `FolderList` render on every action. `MessageList` then passes props to all 400 rows, and the rows render too.

</details>

<details>
<summary>Hint 3 · The direction</summary>

Let each component select the smallest stable thing it needs. The list needs the ids in the folder, and only a new array when the ids really change. Each row can take an `id` and select its own email and whether it's selected or open. Derived data (the counts) should be computed once per real change, not once per call.

</details>

## Spoilers

> Try first! These sections name the tools and techniques.

<details>
<summary>🧰 Tools & approaches</summary>

- **Select primitives and existing values:** `selectById(state, id)`, `state.ui.openId === id`, `selectedIds.includes(id)`. Each returns the same value until that row really changes.
- **`createSelector`** for derived data: it recomputes only when its inputs change. Add `memoizeOptions: { resultEqualityCheck: shallowEqual }` when the inputs change but the result is often the same (the ids in a folder after marking a message as read).
- **`useSelector(selector, shallowEqual)`** is the quick alternative for one component.
- **`memo` rows that take an `id`**, so a parent's render doesn't render them, and they subscribe to their own data.
- **Zustand:** the same rules. `useShallow` compares a derived array or object by its contents.

</details>

<details>
<summary>⚖️ When NOT to use them</summary>

- **Don't memoize every selector.** A selector that returns a field (`state.ui.folderId`) or a number is already stable. `createSelector` around it only adds work.
- **Don't fix it by `memo` alone.** `memo` on the rows hides the list's renders, but the folder list still renders on every action, and every row's props are still compared on every action.
- **`shallowEqual` isn't free:** it walks the array on every action. Cheap for 400 ids; for 50,000, keep the ids per folder in the store instead.
- **Don't turn off the console warnings.** They point at exactly this kind of problem.

</details>

<details>
<summary>📚 Further reading</summary>

- Redux: [Deriving data with selectors](https://redux.js.org/usage/deriving-data-selectors), [`useSelector` and equality](https://react-redux.js.org/api/hooks#equality-comparisons-and-updates), [Reselect `createSelector`](https://reselect.js.org/api/createselector)
- Zustand: [Prevent re-renders with `useShallow`](https://zustand.docs.pmnd.rs/guides/prevent-rerenders-with-use-shallow)
- Mark Erikson: [Using Reselect selectors for encapsulation and performance](https://blog.isquaredsoftware.com/2017/12/idiomatic-redux-using-reselect-selectors/)

</details>

## Solutions

Please give it a real try first: the struggle is where the learning happens.

In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).
