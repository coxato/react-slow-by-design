# 1a · Typing re-renders the whole table
> ⏱ 30 min · 🟢 Beginner · ✅ Automated checks

## Scenario

You work on the admin panel of an online shop. The products page shows the whole catalog: 2,000 products in one table, with prices, stock badges and a small sales chart per row. Last sprint, the team added an "Add a new product" form above the table, so people can add a product without leaving the page.

## Symptom

Typing in the "Product name" field of the "Add a new product" form feels sticky. (The field only creates a new product; it does not filter the table.) Letters appear late, and fast typing sometimes drops into a burst.

Try it: type a product name and watch the "Render commits" panel in the HUD while you type.

## Your goal

| Check | Goal | Problem today |
| --- | --- | --- |
| `ProductRow` commits while typing 10 characters | 0 | 20,000 |
| `ProductTable` commits while typing 10 characters | 0 | 10 |
| `ProductTable` commits when you add a product | ≤ 1 | 2 |
| `ProductRow` commits when you add a product | ≤ 2,001 | 4,001 |
| Submitting the form adds a row with the right name and price | yes | yes |

Run `npm run check 1a` to see your numbers.

## How to measure

In the HUD, click **Reset**, type 10 characters in "Product name", and read `ProductRow` and `ProductTable` under **Render commits**. Then click **Reset**, add a product, and read them again.

<details>
<summary>Optional · More ways to measure</summary>

- **Feel the lag.** A fast laptop hides it. In DevTools → Performance, set CPU to **4× slowdown**, type, and watch **Slowest interaction** in the HUD.
- **See what renders.** Turn on **Highlight renders** in the HUD and type. Every component that renders gets an outline; the color shows how many times in a row.
- **Ask React why.** In React DevTools → Profiler, record while you type a few letters. Click a commit and read "Why did this render?" (turn it on in the Profiler settings).

</details>

## Contract (don't change these)

The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.

<details>
<summary>What the checks rely on</summary>

- `problem/index.tsx` default-exports the exercise root.
- The table component calls `useRenderTracker('ProductTable')`.
- The row component calls `useRenderTracker('ProductRow')`, and each row element has `data-testid="product-row"`.
- The form has fields labelled **Product name** and **Price**, and a button named **Add product**.
- After a successful submit, the new product shows up as a row with its name and its price formatted like `$24.99`.

</details>

## What you'll learn

- Find out which components render when you type, and how many times.
- Read render counts in the HUD and in the React DevTools Profiler.
- Explain why a component re-renders even though its own props did not change.
- Compare several fixes and say which one removes the cause.

## Helpful to know

Nothing. This is a good first exercise.

## Hints

<details>
<summary>Hint 1 · Where to look</summary>

Reset the HUD counters and type one letter in "Product name". Compare `ProductRow` with the number of products. Then open `ProductsPage.tsx` and find where each letter you type is stored. Do the same for a submit: reset, add a product, and count `ProductTable`.

</details>

<details>
<summary>Hint 2 · The cause</summary>

Each keystroke updates state in the page component. When a component's state changes, React renders that component again, and by default every component it renders, too. Here that means the table and all 2,000 rows, for a value that only the form needs. Saving works the same way: the "saving…" state also lives in the page, so the table renders once when saving starts and once more when it ends.

</details>

<details>
<summary>Hint 3 · The direction</summary>

Make the keystroke, and the saving state, update something that sits *below* the page, or next to the table instead of above it. Then the table is no longer part of what React renders when you type. If the value really must stay high, there is also a way to hand the table to the component that owns it without that component creating the table itself.

</details>

## Spoilers

> Try first! These sections name the tools and techniques.

<details>
<summary>🧰 Tools & approaches</summary>

- **State colocation:** keep state as close as possible to the components that use it.
- **Composition:** pass already-created elements down as `children` (or other props), so a component that re-renders does not re-create them.
- **`React.memo`:** skip re-rendering a component when its props are the same as last time.
- **React Compiler:** adds memoization automatically (see exercise 1c).
- **React DevTools Profiler:** "Highlight updates" and "Why did this render?".

</details>

<details>
<summary>⚖️ When NOT to use them</summary>

- **Don't colocate** state that several distant components really need. You will end up passing callbacks around to sync copies. Lift it to the closest common parent instead, and use composition below it.
- **Don't reach for `memo` first.** It adds a props comparison to every render, and it breaks silently as soon as someone passes a new object or an inline function. Moving state is usually simpler and cannot break that way.
- **Don't memoize cheap components.** If a component renders in microseconds, `memo` costs more than it saves. Measure first.
- **Composition is not always possible.** If the table needs the draft value itself (for example, to preview the new row), the table *must* re-render. Then make each row cheap, or use `memo` on the rows.

</details>

<details>
<summary>📚 Further reading</summary>

- React docs: [Choosing the state structure](https://react.dev/learn/choosing-the-state-structure) and [Sharing state between components](https://react.dev/learn/sharing-state-between-components)
- React docs: [`memo`](https://react.dev/reference/react/memo), including "Should you add memo everywhere?"
- Dan Abramov: [Before you memo()](https://overreacted.io/before-you-memo/)
- Kent C. Dodds: [State colocation will make your React app faster](https://kentcdodds.com/blog/state-colocation-will-make-your-react-app-faster)

</details>

## Solutions

Please give it a real try first: the struggle is where the learning happens.

In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).
