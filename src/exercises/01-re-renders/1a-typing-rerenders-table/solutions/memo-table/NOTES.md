# Solution · `memo(ProductTable)`

## What changed

- `ProductTable` is wrapped in `React.memo`. Nothing else changed: the draft still lives in `ProductsPage`.

## Why it passes

On each keystroke, `ProductsPage` still renders. When it reaches `<ProductTable products={…} />`, `memo` compares the new props with the previous ones. `products` comes from the query cache and is the same array as before, so React skips the table and its rows.

The same goes for submitting: the mutation's "saving" flag re-renders the page twice, and `memo` skips the table both times. The table renders once, when the products array changes.

## Why colocation is usually better

It works today, but it is fragile:

- `memo` only helps while **every** prop stays the same. If someone later adds `onSelect={() => …}` or `style={{ … }}` to the table, a new function or object is created on each render, the comparison fails, and all 2,000 rows render again on each keystroke. Nothing warns you. (Exercise 1c is about exactly this.)
- `ProductsPage` still renders on each keystroke. Today that is cheap. Every new thing added to the page makes typing a bit slower again.
- It hides the real question: *who needs this state?* Here, only the form does.

## Trade-offs

- ✅ One-line change. Good as a quick, low-risk patch.
- ⚠️ Treats the symptom; the page still renders for every keystroke.
- ⚠️ Breaks silently when props stop being stable.

## When to choose it

When you can't move the state (for example, a third-party component owns it, or the move is a big refactor), and the subtree is expensive and gets stable props. With the React Compiler on, this kind of memoization is added for you (see exercise 1c).

## Numbers

| Measure | Problem | This solution |
| --- | --- | --- |
| `ProductRow` commits, typing 10 characters | 20,000 | 0 |
| `ProductTable` commits, typing 10 characters | 10 | 0 |
| `ProductTable` commits, adding a product | 2 | 1 |
| `ProductRow` commits, adding a product | 4,001 | 2,001 |

Render counts are exact (from `npm run check 1a`).
