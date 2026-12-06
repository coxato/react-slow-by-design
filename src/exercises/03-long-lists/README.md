# Module 3 · Long lists

Browsers are fast, but not infinitely fast. Every DOM node costs memory, style calculation, layout and paint, and React has to create and update each one. When a list grows to thousands of rows, the size of the DOM itself becomes the problem.

## Exercises

| Id | Exercise | Level | Time |
| --- | --- | --- | --- |
| [3a](./3a-ten-thousand-rows/README.md) | 10,000 rows in the DOM | 🟢 Beginner | 35 min |

More exercises in this module are coming soon.

## Key ideas

- Count DOM nodes before you optimize anything else (`document.querySelectorAll('*').length`).
- Users only see one screen of rows at a time. The rest does not need to exist in the DOM.
- Virtualization (windowing) renders only the visible rows and fakes the scroll height.
- Pagination and "load more" reduce the DOM too, and change the user experience.
- `content-visibility: auto` saves rendering work but keeps every node in the DOM.
- Variable row heights make windowing harder: they must be measured.
- Keep sorting, filtering and Ctrl+F in mind: what is not in the DOM cannot be found by the browser.
