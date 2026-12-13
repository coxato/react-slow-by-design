# Solution · Redux Toolkit: stable selectors

## What changed

The store and reducers are unchanged. Only the reads changed.

- **`store.ts`** gains selectors that return stable values:
  - `selectFolderEmailIds`: `createSelector` over all emails and the folder id, returning ids. With `memoizeOptions: { resultEqualityCheck: shallowEqual }`, it returns the *previous* array when the ids are the same. That happens after marking a message as read: the emails change, the ids don't.
  - `selectUnreadByFolder`: `createSelector` over all emails. Selecting messages doesn't change the emails, so it returns the same object.
  - `selectIsSelected(state, id)` and `selectIsOpen(state, id)`: booleans.
- **`MessageList`** selects only the ids and renders `<MessageRow id={id} />`.
- **`MessageRow`** is wrapped in `memo`. It selects its own email (`selectEmailById`), `selected` and `open`.
- **`FolderList`** uses `selectUnreadByFolder`.

## Why it passes

`useSelector` re-renders a component when its selector returns a different value (`===`).

- **Selecting 3 messages:** the emails don't change, so the ids and the counts keep their references. `MessageList` and `FolderList` don't render. In each row, only `selected` can change, and it changes for 3 rows. **3** row commits, **0** folder list commits.
- **Opening a message:** one email becomes read, and `openId` changes. One row has a new email and `open: true`. **1** row commit. The counts are a new object, so the folder list renders once (the count really changed).
- **Marking 3 as read:** 3 emails change and the selection clears, in one commit. Those 3 rows render once each.

The console warnings are gone too: every selector returns the same result for the same state.

## Trade-offs

- ✅ No new libraries or state shape. The fix is in how components read.
- ✅ Each row's subscription is tiny: one entity lookup and two comparisons per action.
- ⚠️ 400 rows × 3 selectors run after every action. Cheap here; with tens of thousands of rows, combine with virtualization (Module 3).
- ⚠️ `resultEqualityCheck: shallowEqual` compares the whole ids array whenever an email changes. Fine for 400; for much bigger folders, store the ids per folder instead.
- ⚠️ `selectedIds.includes(id)` is linear. With very large selections, use an object or a `Set`-like record (the Zustand solution does).

## When to choose it

When the app already uses Redux Toolkit. This is how idiomatic Redux code reads state: small selectors for single entities and flags, `createSelector` for derived data.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| `MessageRow` commits: select 3 messages | 1,200 | 3 |
| `FolderList` commits: select 3 messages | 3 | 0 |
| `MessageRow` commits: open one message | 400 | 1 |
| `FolderList` commits: open one message | 1 | 1 |
| `MessageRow` commits: mark 3 as read | 400 | 3 |
| `FolderList` commits: mark 3 as read | 1 | 1 |

Counts come from `npm run check 7b`.
