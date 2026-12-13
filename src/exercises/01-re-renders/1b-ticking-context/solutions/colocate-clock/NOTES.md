# Solution · Move the clock into the Clock

## What changed

- **`Clock.tsx`** owns the time: `useState(() => new Date())` and a `setInterval` in an effect.
- **`AppContext.tsx`** no longer has `now` or the timer. Its value is wrapped in `useMemo` with `[theme, cartCount, unreadCount]`.
- **`Footer.tsx`** shows the year from a constant instead of reading the ticking time.

## Why it passes

A tick now changes state inside `Clock` only. React renders `Clock` and nothing above or beside it: **0** `ProductCard` and **0** `Sidebar` commits over 5 ticks, **5** `Clock` commits.

`useMemo` isn't what makes it pass here: the provider renders only when its own state changes, and then the value really is new. It keeps the value stable if the provider's parent ever re-renders.

## Trade-offs

- ✅ The smallest change: one component gets its own state.
- ✅ No new concepts. This is the first fix to try when a single component shows a fast-changing value.
- ⚠️ The context is still one object. Adding to the cart or clearing notifications re-renders every consumer, including `ProductGrid` and its 300 cards (measured: 300 card commits per **Add to cart**). The split-contexts solution fixes that too.
- ⚠️ If several components need the same time, each one would run its own timer. Then a shared clock (context or store) is better.

## When to choose it

When exactly one component shows the value. Start here.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| `ProductCard` commits during 5 ticks | 1,500 | 0 |
| `Sidebar` commits during 5 ticks | 5 | 0 |
| `Clock` commits during 5 ticks | 5 | 5 |
| `ProductCard` commits per **Add to cart** (not checked) | 300 | 300 |

Counts come from `npm run check 1b` and a probe with the same setup.
