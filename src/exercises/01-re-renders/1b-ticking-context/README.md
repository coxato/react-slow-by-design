# 1b · A ticking context re-renders the app
> ⏱ 40 min · 🟡 Intermediate · ✅ Automated checks

## Scenario

The shop's app shell shares its state through one `AppContext`: the signed-in user, the theme, the cart count, unread notifications, and the current time for the "Store time" clock in the header. It was convenient: any component calls `useApp()` and gets what it needs. Then the clock was added, ticking every second.

## Symptom

Nothing happens on screen except the clock, yet every second the header, the sidebar, the footer and all 300 product cards render again. On a slower machine, scrolling the grid hitches once a second.

## Your goal

| Check | Goal | Problem today |
| --- | --- | --- |
| `ProductCard` commits during 5 clock ticks | 0 | 1,500 |
| `Sidebar` commits during 5 clock ticks | 0 | 5 |
| `Clock` commits during 5 seconds | ≥ 5 | 5 |
| After **Dark mode** is switched, every card follows the new theme; **Add to cart** updates the count | yes | yes |

Run `npm run check 1b` to see your numbers.

## How to measure

In the HUD, click **Reset** and wait 5 seconds without touching anything. Under **Render commits**, compare `ProductCard` and `Sidebar` with `Clock`. Turn on **Highlight renders** to see the whole page flash on every tick.

<details>
<summary>Optional · More ways to measure</summary>

- **Profile a few ticks.** In React DevTools → Profiler, record 3 seconds. Each tick is a commit; "Why did this render?" on a card says a context changed.
- **Feel it.** With **4× CPU throttling** in DevTools → Performance, scroll the product grid slowly and watch for a hitch every second.

</details>

## Contract (don't change these)

The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.

<details>
<summary>What the checks rely on</summary>

- `problem/index.tsx` default-exports the exercise root.
- `useRenderTracker('Clock')`, `useRenderTracker('Sidebar')` and `useRenderTracker('ProductCard')` stay in those components. The clock keeps ticking every second.
- Each card has `data-testid="product-card"` and `data-theme` (`light` or `dark`).
- The button named **Dark mode** switches the theme; each card has a button named **Add <product name> to cart**; the cart count is in `data-testid="cart-count"`.

</details>

## What you'll learn

- See who renders when a context value changes, and why "they only read the theme" doesn't help.
- Notice when one value changes far more often than everything around it.
- Decide where a fast-changing value should live.
- Compare three ways to keep a frequent update local.

## Helpful to know

- [1a · Typing re-renders the whole table](../1a-typing-rerenders-table/README.md) covers how where state lives decides what renders.

## Hints

<details>
<summary>Hint 1 · Where to look</summary>

Open `AppContext.tsx`. Which value changes every second? Then find every `useApp()` call: each of those components renders when the context value changes, whatever field it reads.

</details>

<details>
<summary>Hint 2 · The cause</summary>

The provider builds a new `value` object every time it renders, and it renders every second because `now` lives in its state. Every consumer re-renders, and `ProductGrid` passes props to 300 cards, so they render too. Only `Clock` needs the time.

</details>

<details>
<summary>Hint 3 · The direction</summary>

Keep the ticking value away from the components that don't show it. Either give the time to the one component that shows it, or give the time its own channel so that only its readers subscribe to it. The rest of the context should change only when the user, theme, cart or notifications change.

</details>

## Spoilers

> Try first! These sections name the tools and techniques.

<details>
<summary>🧰 Tools & approaches</summary>

- **Colocate the clock:** `Clock` owns `useState` + `setInterval`. The simplest fix when one component shows the value.
- **Split contexts:** one context per concern (`ThemeContext`, `CartCountContext`, `CartActionsContext`, `ClockContext`, …), each provider with its own state and a `useMemo`/`useCallback` value. Providers receive `children`, so their re-renders don't cascade.
- **External store:** a small clock store read with `useSyncExternalStore(subscribe, getSnapshot)`. Only subscribers render on a tick, and the timer runs only while someone listens.
- `useMemo` on the provider value matters when the provider re-renders for other reasons; it doesn't help while the value itself changes every second.

</details>

<details>
<summary>⚖️ When NOT to use them</summary>

- **Don't split every context by default.** A context that changes rarely (user, locale) is fine with many readers.
- **Don't wrap 300 cards in `memo` and stop there.** It hides this symptom, but `ProductGrid` and every other consumer still render every second.
- **A store is overkill for one clock.** Colocating is enough when a single component shows the value. Reach for a store when several distant components read it.
- **Context selectors (`use-context-selector`) are an extra dependency.** Splitting or colocating usually gets you there with plain React.

</details>

<details>
<summary>📚 Further reading</summary>

- React: [`useContext` → Optimizing re-renders when passing objects and functions](https://react.dev/reference/react/useContext#optimizing-re-renders-when-passing-objects-and-functions), [`useSyncExternalStore`](https://react.dev/reference/react/useSyncExternalStore)
- Kent C. Dodds: [How to optimize your context value](https://kentcdodds.com/blog/how-to-optimize-your-context-value)
- Mark Erikson: [A (mostly) complete guide to React rendering behavior](https://blog.isquaredsoftware.com/2020/05/blogged-answers-a-mostly-complete-guide-to-react-rendering-behavior/)

</details>

## Solutions

Please give it a real try first: the struggle is where the learning happens.

In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).
