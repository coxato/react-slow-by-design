# Solution · Composition (children)

## What changed

- A new `ProductsWorkspace` component owns the draft and the "add product" mutation. It renders the header (with an "Unsaved draft" badge), the form, and `{children}`.
- `ProductsPage` keeps only the products query. It creates `<ProductTable … />` and passes it to `ProductsWorkspace` as `children`.

## Why it passes

When you type, the draft state in `ProductsWorkspace` changes, so `ProductsWorkspace` renders again. Its `children` prop, however, is the same element object that `ProductsPage` created earlier: `ProductsPage` did not render, so it did not create a new one. React sees the same element in the same place and skips that whole subtree. `ProductTable` and the rows don't render.

This is the same rule that makes colocation work, used from the other side: a component only re-creates the elements it creates *itself*.

The mutation lives in `ProductsWorkspace` for the same reason. Its "saving" flag flips twice per submit. In `ProductsPage`, each flip would re-render the page, create a new table element, and render all rows: 2 table commits per submit instead of 1.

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
| `ProductTable` commits, adding a product | 2 | 1 |
| `ProductRow` commits, adding a product | 4,001 | 2,001 |

Render counts are exact (from `npm run check 1a`). Measure keystroke timing on your machine with the HUD's "Slowest interaction".
