# Contributing

Thank you for helping! New exercises, better hints, bug fixes and clearer English are all welcome.

Please follow the [Code of Conduct](./CODE_OF_CONDUCT.md). Write in plain English with short sentences: many learners are not native speakers.

## Setup

```bash
npm install
npm run dev
```

Node 22.22+ (24 recommended, see `.nvmrc`), with the npm that comes with it. Commit `package-lock.json` changes.

## Principles (non-negotiable)

1. **Every exercise is independent.** Own screen, own data, own checks, own providers (QueryClient, Redux store). Nothing carries over between exercises. Exercises share only `src/shared/`.
2. **Every exercise has a measurable goal.** Numbers, not "make it faster".
3. **Checks are deterministic.** They count things: render commits, requests, DOM nodes, function calls. They never assert milliseconds.
4. **Checks don't depend on the solution.** They test behaviour and numbers through a small, documented contract, so any valid approach passes. If a valid solution can't pass, change the scenario, never weaken the check.
5. **Problem code looks real.** Code a real team might ship. No comments that hint at the fix, no `TODO: optimize`. Slowness comes from real causes. If you really need artificial CPU cost, use `simulateWork(ms)` from `@shared/perf` (it is 0 in tests).
6. **Trade-offs over recipes.** Ship 2+ solutions where it makes sense, each with notes on when to choose it. Every README has a "When NOT to use them" section.
7. **The React Compiler is off by default** (annotation mode), so classic re-render problems stay visible.
8. **Everything lives on `main`, solutions included**, in `solutions/` next to `problem/`.
9. **No spoilers in sight.** Hints, tools, trade-offs and further reading are collapsed. Visible text never names the fix.
10. **No StrictMode around exercises.** It double-renders in development and would distort render counts.

## Exercise anatomy

```
src/exercises/<NN-module>/<id>-<slug>/
├── README.md              # follows the template below exactly
├── README.es.md           # optional: Spanish translation (same template, Spanish headings)
├── meta.ts                # defineExercise({ … }), with optional `translations.es`
├── handlers.ts            # optional: exercise-specific API routes (export `handlers`)
├── problem/               # the ONLY folder learners edit
│   └── index.tsx          # default export: the exercise root (creates its own providers)
├── checks.ts              # export function defineChecks(load)
├── checks.test.tsx        # defineChecks(() => import('./problem'))      → npm run check <id>
└── solutions/
    └── <approach>/
        ├── index.tsx      # a FULL copy of the fixed exercise (never import from ../../problem)
        ├── meta.ts        # defineSolution({ title, summary, order?, translations? })
        ├── NOTES.md       # what changed, why it passes, trade-offs, when to choose it, numbers
        └── solution.test.tsx  # defineChecks(() => import('./index'))
```

- **Ids:** module number + letter (`2c`). The folder is `<id>-<slug>`.
- **`tryIt` in `meta.ts`** is the first step learners read: one concrete action on the screen and the HUD panel to watch ("Type a product name… watch `ProductRow` under **Render commits**"). Never "try the screen", never the fix.
- **Discovery is automatic** (`import.meta.glob`). Adding an exercise or a solution never requires editing a central list.
- **Imports:** use `@shared/...` for shared code (`@shared/perf`, `@shared/api`, `@shared/ui`, `@shared/data`, `@shared/test`).
- **Exercise API routes** in `handlers.ts` must use paths no other exercise uses (e.g. `/ex-5b/...`).

### Screen UI: controls look like what they do

Learners must understand the screen in seconds. If a control can be mistaken for something else, they test the wrong thing and never feel the problem. Before you open a PR, look at every screen and ask: *what would someone think this does?*

- **Forms create or save data.** Make it a classic form: a title that says what submitting does ("Add a new product"), labels above inputs, fields stacked in a column, and the buttons at the bottom. Never put form fields in one row: a row of inputs above a list reads as a filter bar.
- **Search finds or filters what is already there.** Magnifier icon, `type="search"`, and results that change as you type ("Showing 20 of 134 results for …").
- **Filters and sorting** sit right next to the thing they change, and the current state is visible (↑/↓, a selected chip).
- **Actions** are buttons with a verb ("Add product", "Archive"). Clickable things look clickable.
- **Keep screen code plain.** Style each screen in its own CSS module with the basic `@shared/ui` pieces. Don't add UI abstractions or a component library: learners should spend their time on the slow components, not on reading UI code, and a UI kit adds renders of its own.

### The contract

Each README lists what the checks rely on, under **Contract (don't change these)**:

- `useRenderTracker('Name')` calls in specific components
- `trackWork('name', fn)` calls around specific functions
- `data-testid`s, roles and accessible names of specific elements
- the default export of `problem/index.tsx`

Keep it small. Everything else is free to change.

In the README, the list sits in a collapsed `<details>` block, after one fixed intro line (`npm test` checks both). The real guide is the code: every contract line in `problem/` and `solutions/` has a `// Keep: <why>` comment on it or just above it (`{/* Keep: … */}` inside JSX). `npm test` fails on a `useRenderTracker(`, `trackWork(`, `data-testid=` or `export default` in `index.tsx` without one. Lines only the HUD reads (a `useRenderTracker` the checks don't count) get one too: the README tells learners to watch them. A `Keep:` comment says what relies on the line, never how to fix the problem.

### Writing checks

- Use `renderExercise(load, { api, latencySeed, userOptions })` from `@shared/test`. It returns `{ user, perf, api }`.
- Report numbers with `expectGoal(label, measured).toBe / toBeAtMost / toBeAtLeast / toBeBetween(…)` and behaviour with `expectBehaviour(label, ok, measured, goal)`. They print `Label: measured (goal: …)`, which `npm run check` shows as is. `npm run verify:problems` fails if a problem fails with any other kind of error.
- **Time:** with `vi.useFakeTimers()`, move time with `advanceTime(ms)` (it lets network answers land like in a browser) and type with `typeSlowly(user, element, text, { delayMs })`.
- **Lists:** jsdom has no layout. Call `mockLayout({ viewport, itemSize })` before rendering, scroll with `simulateScroll(…)`, and count DOM nodes over time with `observeMax(selector)` / `observeCount(selector)`.
- **Races:** latency is random but seeded. If a race must happen for the problem to fail, pick a `latencySeed` that produces it and explain it in a comment. That is calibration, not cheating: any valid solution still passes.
- **Expensive measurements:** when several goals share one slow interaction (e.g. typing into a 2,000-row page), run it once in a memoized helper and read the numbers in each `it` (see `1a/checks.ts`).
- **Never** assert milliseconds, and never look at implementation details that aren't in the contract.

## README template (exact headings and order)

`npm test` checks this structure.

```md
# 2a · The search box that floods the server
> ⏱ 30 min · 🟢 Beginner · ✅ Automated checks

## Scenario            — the story, 2–4 sentences
## Symptom             — what the user feels; what to try in the browser
## Your goal           — table: Check | Goal | Problem today
## How to measure      — one short paragraph: the HUD panels to watch
<details><summary>Optional · More ways to measure</summary>…DevTools steps; 4× CPU throttling…</details>
## Contract (don't change these)
The checks rely on a few names in the code. Each one has a `Keep:` comment next to it. Everything else is yours to change.
<details><summary>What the checks rely on</summary>…</details>
## What you'll learn   — 3–5 skills, phrased without naming the fix
## Helpful to know     — links to related exercises (knowledge only)

## Hints
<details><summary>Hint 1 · Where to look</summary>…</details>
<details><summary>Hint 2 · The cause</summary>…</details>
<details><summary>Hint 3 · The direction</summary>…</details>

## Spoilers
> Try first! These sections name the tools and techniques.

<details><summary>🧰 Tools & approaches</summary>…</details>
<details><summary>⚖️ When NOT to use them</summary>…</details>
<details><summary>📚 Further reading</summary>…</details>

## Solutions
In the HUD, under **Running**, pick a reference solution to run it in place of your code. Or open `solutions/` (each has a NOTES.md).
```

Keep the visible instructions short: learners should start fixing within a few minutes of a 30-minute exercise. **How to measure** shows one paragraph (at most 400 characters) that says what to do on the screen and which HUD panel to read; everything else goes in its optional block. Mention CPU throttling once, in that block (the HUD already shows a tip). Don't repeat it in the Symptom or the solution notes.

Leave a blank line after each `<summary>…</summary>` line and before `</details>`, so the Markdown inside renders (on GitHub and in the app).

### Visibility rules

- Everything outside `<details>` must not name the fix: no library names that are the answer, no hook names that are the answer, no technique names that are the answer. In 2a, visible text never says "debounce".
- Titles, summaries and tags describe the **symptom** or the **area**, never the fix.
- Module READMEs may name the module's techniques in general (that is the module's topic), but never say which exercise uses which.

### Spanish translation (optional)

The app has an EN | ES switch. It changes the instructions and the HUD. Exercise code, the exercise screens and the `npm run check` output stay in English: the checks find elements by their English labels.

- **README.es.md** next to `README.md`. Without it, the app shows the English README with a "not translated yet" note. When it exists, `npm test` checks it like the English one, with the Spanish headings and fixed lines from `src/app/smoke.test.tsx` (`## Contexto`, `## Síntoma`, `## Tu objetivo`, `## Cómo medir`, …), and the same number of goal rows and contract items as `README.md`.
- **`translations.es`** in `meta.ts` (`title`, `summary`, `tryIt`) is required when `README.es.md` exists: its first line is `# <id> · <Spanish title>`. Solutions can add `translations: { es: { title, summary } }` for the HUD. `NOTES.md` stays in English.
- **Module READMEs** can have a `README.es.md` too, starting with `# Módulo N · …`. The home page reads its title and first paragraph.
- **Spanish from Spain**, with "tú". Name HUD panels exactly as the Spanish HUD shows them (`src/shared/i18n/es.ts`: **Commits de render**, **Peticiones**, **Reiniciar**, **En ejecución**…). Quote the exercise's own on-screen labels in English, as they appear: «Product name».
- The same visibility rules apply: visible Spanish text never names the fix.
- App and HUD texts live in `src/shared/i18n/en.ts` and `es.ts`. `es.ts` is typed from `en.ts`, so a missing key fails `npm run typecheck`, and a test checks that each translation keeps its `{{variables}}` and tags.

### Hint rules

Exactly 3 hints, each giving away a bit more:

1. **Where to look:** which HUD panel or DevTools view to open, and what to do in the UI to see the problem.
2. **The cause:** what is actually going wrong, in plain words.
3. **The direction:** the shape of the fix, without code and without naming a library.

**Tools & approaches** lists the options that apply, without saying which one solves it or how.

## Definition of done (per exercise)

- [ ] Every control looks like what it does (see *Screen UI*). Check it on a real screen, narrow and wide, in dark mode (the default) and light mode. Use the tokens; for a color the tokens don't cover, write the light value and override it with `:global(:root[data-theme='dark']) .rule` (never `prefers-color-scheme`: the theme is the learner's choice).
- [ ] The problem renders, looks realistic, and its slowness is noticeable in the browser with 4× CPU throttling (expected HUD numbers are in the README).
- [ ] `npm run lint` and `npm run typecheck` pass with no disable comments in `problem/` or `solutions/` (inline ESLint config is ignored there anyway).
- [ ] `npm run check <id>` fails on the problem, with measured-vs-goal messages.
- [ ] Every solution passes, has a `NOTES.md`, and shows up in the HUD switch.
- [ ] The README follows the template exactly: 3 hints (where to look → cause → direction), spoilers collapsed, no visible text names the fix, the contract is complete, minimal and collapsed, and every contract line in the code has a `// Keep:` comment.
- [ ] It works when opened directly by URL on a fresh load (problem and each solution, e.g. `/exercises/2a?v=solution:pacer`), and does not depend on other exercises.
- [ ] `npm run verify:problems` passes.

## Pull requests

- **One PR per exercise**, containing the problem, checks, README and all solutions.
- Start with `npm run new:exercise`. It creates the folder from the template with every file in place.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org): `feat(ex-2a): add search flooding exercise`, `feat(ex-2a): add pacer solution`, `fix(hud): …`, `chore(infra): …`, `docs: …`.
- Before you push: `npm run lint && npm run typecheck && npm test && npm run verify:problems`.

## Ideas for exercises

Open an issue with the **Propose an exercise** template first, so we can agree on the scenario and the measurable goal before you build it.
