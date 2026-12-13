# 2b · Filtering 20,000 lines makes typing sticky
> ⏱ 40 min · 🟡 Intermediate · ✅ Automated checks + one manual check (HUD)

## Scenario

The on-call team searches 20,000 log lines from the last 8 hours. The **Filter logs** box filters as you type: it matches the service and the message, highlights the matches, and shows the newest 500. Each line is also parsed for display (the URL, the request duration). Every part is reasonable on its own, and all of it runs on every keystroke.

## Symptom

Type in **Filter logs**: letters appear late, in bursts. On a slower machine, typing a word feels like typing through glue. The results are correct; the field just can't keep up.

## Your goal

| Check | Goal | Problem today |
| --- | --- | --- |
| Keystrokes whose update also had to render the log list (typing `Timeout`) | 0 | 7 of 7 |
| The search box shows exactly what was typed | yes | yes |
| After typing, the count and the lines match the final query | yes | yes |
| 🖐 **Manual:** HUD **INP** while typing, with 4× CPU throttling | < 200 ms | ≈ 440 ms |

Run `npm run check 2b` to see your numbers. The last row is a manual check: measure it with the HUD.

## How to measure

In DevTools → Performance, set **CPU: 4× slowdown**. In the HUD, click **Reset**, then type `billing timeout` in **Filter logs** at your normal speed. Read **INP** and **Long tasks** under **Responsiveness**: each long task is a keystroke the page couldn't answer in time.

<details>
<summary>Optional · More ways to measure</summary>

- **Record it.** In DevTools → Performance, record while you type. Each keystroke is one long yellow block: React rendering the whole list before the field can show the letter.
- **Without throttling.** Type fast without the slowdown. It's still sticky, just less.
- **Count commits.** In React DevTools → Profiler, record a few keystrokes. Look at what renders in the same commit as the search box.

</details>

## Contract (don't change these)

The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.

<details>
<summary>What the checks rely on</summary>

- `problem/index.tsx` default-exports the exercise root.
- The search box (`type="search"`) is labelled **Filter logs**.
- The component that renders the lines calls `useRenderTracker('LogList')`.
- Each shown line has `data-testid="log-line"`; the number of matching lines is in `data-testid="match-count"`.
- A line matches when its service or message contains the query (case-insensitive). The newest 500 matches are shown.

</details>

## What you'll learn

- Tell the difference between "the work is slow" and "the work blocks the input".
- Split one update into the part the user must see now and the part that can follow.
- Measure responsiveness with INP and long tasks, not by feel.
- Know why a fixed delay is a worse fit than letting React schedule the work.

## Helpful to know

- [1a · Typing re-renders the whole table](../../01-re-renders/1a-typing-rerenders-table/README.md) covers how where state lives decides what renders.
- [2a · The search box that floods the server](../2a-search-floods-server/README.md) is the server-side cousin of this exercise.

## Hints

<details>
<summary>Hint 1 · Where to look</summary>

Read `LogViewer.tsx`. One `query` state feeds both the search box and `LogList`. When you type a letter, what has to finish before the box can show it?

</details>

<details>
<summary>Hint 2 · The cause</summary>

The letter and the list are one update. React renders the field, then filters 20,000 lines and renders 500 parsed, highlighted rows, all before it can paint the letter. On a slow device, that's hundreds of milliseconds per keystroke. The filter itself is fine; the problem is that the field waits for it.

</details>

<details>
<summary>Hint 3 · The direction</summary>

Give the field its value right away, and let the list follow a moment later, in a render that React can pause when the next key arrives. Then make sure the urgent render doesn't touch the list at all: a component whose props didn't change can skip rendering.

</details>

## Spoilers

> Try first! These sections name the tools and techniques.

<details>
<summary>🧰 Tools & approaches</summary>

- **`useDeferredValue(query)`:** the field uses `query`; the list gets the deferred copy. React renders the new list in the background and drops that render if another key arrives.
- **`useTransition`:** two states. `setQuery(value)` for the field, `startTransition(() => setListQuery(value))` for the list. `isPending` tells you the list is behind.
- **`memo` on the list.** Without it, the urgent render (with the old list query) still renders the whole list, and nothing improves. Keep "stale" styling outside the memoized list: a `stale` prop would change on the urgent render and defeat `memo`.
- Show that the list is catching up (dim it while `query !== deferredQuery` or `isPending`).

</details>

<details>
<summary>⚖️ When NOT to use them</summary>

- **Debounce is a worse fit here.** It waits a fixed time on every device: too long on a fast laptop, still blocking on a slow phone once the work starts. Deferred rendering adapts: fast devices update almost at once, slow ones skip intermediate queries. Debounce is right for network requests (2a).
- **Don't defer the input itself.** A controlled input must update urgently, or typing breaks.
- **It doesn't make the work cheaper.** If one keystroke's list takes 2 seconds, the list will lag 2 seconds. Then cut the work too: fewer rows (virtualization, Module 3), cheaper parsing, or a Web Worker for the filter.
- **Not for work outside React.** Deferral only splits React rendering. A 300 ms loop in an event handler still blocks.

</details>

<details>
<summary>📚 Further reading</summary>

- React: [`useDeferredValue`](https://react.dev/reference/react/useDeferredValue), [`useTransition`](https://react.dev/reference/react/useTransition)
- web.dev: [Interaction to Next Paint (INP)](https://web.dev/articles/inp), [Optimize long tasks](https://web.dev/articles/optimize-long-tasks)
- Dan Abramov: [Beyond React 16](https://legacy.reactjs.org/blog/2018/03/01/sneak-peek-beyond-react-16.html) (the original time-slicing demo)

</details>

## Solutions

Please give it a real try first: the struggle is where the learning happens.

In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).
