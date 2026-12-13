# Solution · Split the context by how often it changes

## What changed

- **`AppContext.tsx`** now has one context per concern, each with its own hook:
  - `UserContext`: never changes.
  - `ThemeContext`: `{ theme, toggleTheme }`, memoized.
  - `CartCountContext`, a number, and `CartActionsContext`, `{ addToCart }`, which never changes.
  - `NotificationsContext`: `{ unreadCount, markAllRead }`.
  - `ClockContext`: the current `Date`, ticking every second.
- **Each provider owns its state** and receives `children`. When `ClockProvider` ticks, it re-renders, but `children` is the same element as before, so React skips everything inside except the components that read `ClockContext`.
- **Components read only what they show:** `Clock` → `useNow()`, `Sidebar` → `useUser()`, `ProductGrid` → `useTheme()` and `useCartActions()`. The cart count and the notifications button moved into small components (`CartCount`, `NotificationsButton`) so the header doesn't need those contexts.

## Why it passes

Only `Clock` reads `ClockContext`: **5** `Clock` commits, **0** for cards and sidebar.

Bonus, not checked: adding to the cart changes only `CartCountContext`. `ProductGrid` reads the actions context, whose value never changes, so **0** cards render per **Add to cart** (the other solutions: 300).

## Trade-offs

- ✅ Fixes the whole family of problems, not just the clock: every kind of change reaches only its readers.
- ✅ Plain React, no dependencies.
- ⚠️ More code: five contexts, five providers, five hooks. Splitting "state" and "actions" is a pattern to learn.
- ⚠️ A context with an object value still re-renders all its readers when any field changes. Split again, or move to a store with selectors, if that hurts.

## When to choose it

When one big context mixes values that change at very different rates, and many components read it. Typical for app shells.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| `ProductCard` commits during 5 ticks | 1,500 | 0 |
| `Sidebar` commits during 5 ticks | 5 | 0 |
| `Clock` commits during 5 ticks | 5 | 5 |
| `ProductCard` commits per **Add to cart** (not checked) | 300 | 0 |

Counts come from `npm run check 1b` and a probe with the same setup.
