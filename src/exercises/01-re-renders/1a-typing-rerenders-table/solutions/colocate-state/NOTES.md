# Solution · Colocate state

## What changed

- The draft (`name`, `price`) moved from `ProductsPage` into `QuickAddForm`.
- The "add product" mutation moved with it, because only the form uses it.
- `ProductsPage` now renders `<QuickAddForm />` with no props.

## Why it passes

Typing updates state in `QuickAddForm`. React renders `QuickAddForm` and its inputs, and nothing else. `ProductsPage`, `ProductTable` and the 2,000 `ProductRow`s are not part of that render at all, so their commit counts stay at 0.

When you submit, the mutation updates the products query, and the table renders once with the new row. That is a render we want.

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

Render counts are exact (they come from `pnpm check 1a`). With 4× CPU throttling, the slowest keystroke goes from hundreds of milliseconds to a few milliseconds; measure it on your machine with the HUD's "Slowest interaction".
