# Solution · Zustand: per-row selectors and useShallow

## What changed

The Redux store is replaced by a Zustand store with the same data, and the reads follow the same rules as the Redux solution.

- **`store.ts`:** `createMailStore()` builds a vanilla store (`createStore`): emails by id, `emailIds`, `folderId`, `openId`, and `selected` as a record (`{ [id]: true }`). The actions (`openEmail`, `toggleSelected`, `markSelectedAsRead`, …) replace only the emails that change.
- **A store per mount:** `index.tsx` creates it in `useState` and shares it through `MailStoreContext`, so each run of the exercise starts with a fresh mailbox. `useMailStore(selector)` wraps Zustand's `useStore`.
- **`MessageList`:** `useMailStore(useShallow((state) => state.emailIds.filter(...)))`. The filter still builds a new array every time, but `useShallow` compares it item by item and keeps the old one when the ids are the same.
- **`MessageRow`:** `memo`, prop `id`. It selects `state.emails[id]`, `state.selected[id] === true` and `state.openId === id`.
- **`FolderList`:** `useMailStore(useShallow(countUnread))`. A new object every time, compared key by key.

## Why it passes

Like `useSelector`, `useStore` re-renders when the selected value changes (`Object.is`); `useShallow` turns that into "the contents changed".

- **Select 3 messages:** only `selected` changes. The ids and the counts are shallow-equal, so the list and the folder list don't render. 3 rows see a new boolean: **3** commits, **0** for the folder list.
- **Open a message:** one email object is new, and `openId` changes: **1** row; the counts change: **1** folder list commit.
- **Mark 3 as read:** one `set` call changes 3 emails and clears the selection: **3** rows, **1** folder list commit.

## Trade-offs

- ✅ Less code than Redux: no slices, no action types, no provider-specific hooks. `selected` as a record makes the per-row check constant time.
- ✅ `useShallow` is easy to reach for and reads well.
- ⚠️ `useShallow` doesn't skip the work: `countUnread` still walks 1,000 emails after every change, and the filter runs too. Only the render is skipped. Redux's `createSelector` skips the computation as well when its inputs are unchanged.
- ⚠️ Zustand has no dev warning for unstable selectors. In Zustand 5, a selector that returns a new object every time can even cause an infinite loop ("getSnapshot should be cached"). Know the rule before you need it.

## When to choose it

When you want a small store with no ceremony and your team is comfortable with selector rules. For heavy derived data, add memoization (or keep derived values in the store).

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
