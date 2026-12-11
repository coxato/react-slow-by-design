# Solution · Colocate state

## What changed

- The draft (`name`, `price`) moved from `ProductsPage` into `QuickAddForm`.
- The "add product" mutation moved with it, because only the form uses it.
- `ProductsPage` now renders `<QuickAddForm />` with no props.

## Why it passes

Typing updates state in `QuickAddForm`. React renders `QuickAddForm` and its inputs, and nothing else. `ProductsPage`, `ProductTable` and the 2,000 `ProductRow`s are not part of that render at all, so their commit counts stay at 0.

When you submit, the mutation's "saving" flag flips twice (on, then off). The mutation lives in the form now, so those flips re-render only the form. The products query gets the new row, and the table renders once. That is a render we want.

If you move only the draft and leave the mutation in the page, typing passes but each submit renders the table twice: 2 `ProductTable` and 4,001 `ProductRow` commits instead of 1 and 2,001.

## Trade-offs

- ✅ Removes the cause. There is nothing to keep stable and nothing that can silently break later.
- ✅ Less code in the page. The form is now self-contained and easy to move.
- ⚠️ If another part of the page needs the draft later (for example, an "Unsaved draft" badge in the header), you will have to lift it again. Then look at the composition solution.

## When to choose it

First. Ask "who needs this state?" before anything else. Here only the form needs the draft, so the form should own it.

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| `ProductRow` commits, typing 10 characters | 20,000 | 0 |
| `ProductTable` commits, typing 10 characters | 10 | 0 |
| `ProductTable` commits, adding a product | 2 | 1 |
| `ProductRow` commits, adding a product | 4,001 | 2,001 |

Render counts are exact (they come from `npm run check 1a`). Measure keystroke timing on your machine with the HUD's "Slowest interaction".
