# Solution · Composition (children)

## What changed

- A new `ProductsWorkspace` component owns the draft. It renders the header (with an "Unsaved draft" badge), the form, and `{children}`.
- `ProductsPage` keeps the products query and creates `<ProductTable … />`, but passes it to `ProductsWorkspace` as `children`.

## Why it passes

When you type, the draft state in `ProductsWorkspace` changes, so `ProductsWorkspace` renders again. Its `children` prop, however, is the same element object that `ProductsPage` created earlier: `ProductsPage` did not render, so it did not create a new one. React sees the same element in the same place and skips that whole subtree. `ProductTable` and the rows don't render.

This is the same rule that makes colocation work, used from the other side: a component only re-creates the elements it creates *itself*.

## Trade-offs

- ✅ Keeps state high when it must be high (here: the header badge needs the draft).
- ✅ No memoization, nothing to keep stable.
- ⚠️ A bit less obvious to read. Leave a comment so nobody "simplifies" it back.
- ⚠️ Only works if the subtree doesn't need the state itself. If the table had to show the draft, it would have to re-render.

## When to choose it

When several parts of a component need the same state (so you can't push it down), but a big part of what it renders doesn't care about that state.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| `ProductRow` commits, typing 10 characters | 20,000 | 0 |
| `ProductTable` commits, typing 10 characters | 10 | 0 |

Render counts are exact (from `pnpm check 1a`). Measure keystroke timing on your machine with the HUD's "Slowest interaction" and 4× CPU throttling.
