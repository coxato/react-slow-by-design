# SPEC — React Perf Lab

> Build spec for Claude Code. Read the whole file before writing any code.
> Build in the phases from §12 and stop for review at the end of each phase.

- **Working name:** `react-perf-lab`
- **Repository:** `github.com/<OWNER>/<REPO>` (placeholder: fill in before Phase 1; scripts and badges read it from `package.json` → `repository.url`)
- **License:** MIT
- **Language of all content:** English, short sentences, friendly to non-native readers

---

## 1. What we are building

A public, open-source repo of hands-on React performance exercises.

Each exercise is a small, realistic screen that is **slow on purpose**. The learner:

1. **Feels** the symptom in the browser.
2. **Measures** it with the built-in on-screen overlay (the "Perf HUD") and browser DevTools.
3. **Fixes** it by editing the exercise's `problem/` folder.
4. **Verifies** it with `pnpm check <id>`, an automated test that turns green when the goal is reached.
5. **Compares** their result with the reference solutions using the HUD's Problem/Solution switch.

Audience: React developers with about 1+ year of experience, worldwide. The repo will be shared on GitHub, LinkedIn and other social media, so first impressions matter: fast setup, works in online editors with no install, clean UI, clear READMEs.

---

## 2. Principles (non-negotiable)

1. **Every exercise is independent.** Own screen, own data, own checks, own providers (QueryClient, Redux store). Nothing carries over between exercises. A learner can open any exercise first.
2. **Every exercise has a measurable goal**: numbers, not "make it faster".
3. **Automated checks are deterministic.** They count things: component commits, network requests, DOM nodes, function calls. They never assert wall-clock milliseconds, because timings vary between machines.
4. **Checks don't depend on the solution.** They test behaviour and numbers through a small documented "contract" (§6.3), so any valid approach passes. If a valid solution cannot pass, change the scenario, never weaken the check.
5. **Problem code looks real.** It should look like code a real team might ship. No comments that hint at the fix. No `TODO: optimize`. Slowness comes from real causes (large DOM, wide re-renders, extra requests, sorting big arrays, many `Intl` formatters). If artificial CPU cost is really needed, use the shared `simulateWork(ms)` helper, which is clearly named, documented in the README as "stands in for real work", and set to 0 in tests.
6. **Trade-offs over recipes.** Where sensible an exercise ships ≥ 2 solutions, each with notes on when to choose it. Every README has a "When NOT to use them" section (collapsed, §6.5).
7. **The React Compiler is off by default** (annotation mode, §7.9), so classic re-render problems stay visible. Exercise 1c teaches turning it on.
8. **Everything lives on `main`, solutions included.** Each exercise keeps its solutions in a `solutions/` folder next to `problem/`. The repo works as-is in online editors (StackBlitz, GitHub Codespaces), and the HUD's Problem/Solution switch works for everyone (§5).
9. **No spoilers in sight.** Hints, tools, trade-offs and further reading are collapsed in every README. Visible text (titles, summaries, tags, "What you'll learn") never names the fix (§6.5).
10. **No StrictMode around exercises.** StrictMode renders twice in development on purpose, which would distort render counts. Explain this in the README FAQ.

---

## 3. Tech stack

Use the latest stable version of each at scaffold time and pin exact versions in `package.json`.

| Area | Choice | Notes |
|---|---|---|
| Runtime | Node 24 LTS (`.nvmrc`), `engines.node >=22` | |
| Package manager | pnpm (`packageManager` field set) | Single package, **not** a monorepo: one install, works in online editors |
| Online editors | StackBlitz + GitHub Codespaces (`.devcontainer/devcontainer.json`) | "Open in…" badges in the README |
| Build | Vite + TypeScript (strict) | |
| UI | React 19.2+ | |
| Routing | React Router (declarative mode) | Hash or base-path routing so GitHub Pages works |
| Server state | `@tanstack/react-query` v5 + devtools | |
| Client state | `@reduxjs/toolkit` 2.x + `react-redux` | Used only in 1b (optional) and 6b solution B |
| Lists | `@tanstack/react-virtual` | |
| Debounce/throttle | `@tanstack/react-pacer` (still beta: pin it) | Always shown next to a hand-written version |
| Mock API | MSW 2.x (browser worker + `msw/node` in tests) | |
| Fake data | `@faker-js/faker`, seeded | |
| Tests | Vitest + jsdom + Testing Library + user-event | Vitest Browser Mode only as a fallback (§7.7) |
| Metrics | `web-vitals` (INP in the HUD) | |
| README panel | `react-markdown` + `rehype-raw` | So `<details>` blocks stay collapsible in the app |
| Compiler | `babel-plugin-react-compiler` | How it plugs into Vite depends on the `@vitejs/plugin-react` major version (newer versions moved Babel to a separate plugin). Follow the current React Compiler + Vite docs. |
| Lint | ESLint (flat config) + `eslint-plugin-react-hooks` (latest) + typescript-eslint | |
| Styling | CSS Modules + one global tokens file (CSS variables) | No UI framework. Dark by default; a sun/moon switch in the page headers picks light (`<html data-theme>`, remembered in localStorage) |
| Scripts | TypeScript run with `tsx` | |

There is one `package.json` for everything, including libraries used only by solutions.

---

## 4. Repository structure

```
react-perf-lab/
├── .devcontainer/
│   └── devcontainer.json     # GitHub Codespaces: Node 24 + pnpm, runs install on create
├── .github/
│   ├── workflows/
│   │   ├── ci.yml
│   │   └── pages.yml
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug.yml
│   │   └── propose-exercise.yml
│   └── PULL_REQUEST_TEMPLATE.md
├── public/
│   └── mockServiceWorker.js
├── scripts/
│   ├── check.ts              # pnpm check <id> | --all
│   ├── reset.ts              # pnpm reset <id>
│   ├── new-exercise.ts       # pnpm new:exercise
│   └── verify-problems.ts    # pnpm verify:problems (every problem fails, every solution passes)
├── src/
│   ├── main.tsx
│   ├── app/                  # shell, home page, exercise page, routing, discovery
│   ├── shared/
│   │   ├── api/              # MSW handlers, in-memory DB, latency/error config, request log, fake price stream
│   │   ├── data/             # seeded data generators
│   │   ├── perf/             # useRenderTracker, trackWork, registry, simulateWork
│   │   ├── hud/              # Perf HUD (separate React root)
│   │   ├── ui/               # small UI kit: Button, Input, Table styles, Spinner, Skeleton, Badge
│   │   └── test/             # setup, renderExercise, layout mocks, scroll helpers, matchers
│   ├── exercises/
│   │   ├── 01-re-renders/
│   │   │   ├── README.md                     # module overview
│   │   │   ├── 1a-typing-rerenders-table/
│   │   │   │   ├── README.md
│   │   │   │   ├── meta.ts
│   │   │   │   ├── handlers.ts               # optional, exercise-specific API handlers
│   │   │   │   ├── problem/                  # ← the ONLY folder learners edit
│   │   │   │   │   └── index.tsx             # default export: the exercise root
│   │   │   │   ├── checks.ts                 # defineChecks(load)
│   │   │   │   ├── checks.test.tsx           # runs checks against ./problem
│   │   │   │   └── solutions/                # reference solutions, shown by the HUD switch
│   │   │   │       └── colocate-state/
│   │   │   │           ├── index.tsx
│   │   │   │           ├── meta.ts
│   │   │   │           ├── NOTES.md
│   │   │   │           └── solution.test.tsx # runs the same checks against this solution
│   │   │   └── ...
│   │   ├── 02-input-responsiveness/
│   │   ├── 03-long-lists/
│   │   ├── 04-server-state/
│   │   ├── 05-mutations-perceived-speed/
│   │   └── 06-shared-data-live-updates/
│   └── capstone/             # Phase 3 (same anatomy as an exercise, larger)
├── CLAUDE.md                 # condensed rules for future Claude Code sessions
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md        # Contributor Covenant
├── LICENSE
├── README.md
└── SPEC.md                   # this file
```

Exercise IDs: module number + letter (`1a`, `2c`, `6b`). The capstone ID is `capstone`.

Discovery is automatic (`import.meta.glob`). **Adding an exercise or a solution never requires editing a central registry**, which avoids merge conflicts between contributors.

---

## 5. Solutions and the Problem/Solution switch

### 5.1 Where solutions live
- On `main`, in `<exercise>/solutions/<approach>/`, next to `problem/`. There is a single branch.
- Solutions never import from `problem/`, and problems never import from `solutions/`.
- The root README and every exercise README ask learners, politely, to try before opening `solutions/` or the switch.

### 5.2 The Problem/Solution switch
- The HUD lists "Problem" plus every solution of the current exercise (found with `import.meta.glob`, labelled from each solution's `meta.ts`).
- Switching remounts the exercise root with the chosen version, resets the DB and the counters, and keeps the same API settings, so numbers are directly comparable.
- The first time a learner picks a solution for an exercise, ask once: "Show a solution? You can keep trying first." Remember the answer per exercise (localStorage, wrapped in try/catch).
- The selected version is part of the URL (`?v=solution:<approach>`), so a before/after comparison can be shared as a link.
- It never changes files. It only changes which component is rendered.

### 5.3 How learners work (document in README)
- **Online, no install:** open the repo in StackBlitz or GitHub Codespaces from the README badges. `pnpm dev` and `pnpm check <id>` must work in both. Verify this, and document any limitation.
- **Locally:** fork, clone, `git switch -c my-work`, `pnpm install && pnpm dev`.
- Edit only `problem/`. Run `pnpm check 2a`. Compare with the switch.
- `pnpm reset 2a` restores the original slow version.

### 5.4 `pnpm reset <id>`
- Restores `<exercise>/problem/` from the first ref that exists: `upstream/main`, `origin/main`, `main`.
- Shows which files will be discarded and asks for confirmation (`--yes` skips).
- Where git isn't available (e.g. StackBlitz), the script says so and explains how to restore: reopen the original project link, or use the editor's file history.

---

## 6. Exercise anatomy

### 6.1 `meta.ts`
```ts
export default defineExercise({
  id: '2a',
  module: 2,
  slug: 'search-floods-server',
  title: 'The search box that floods the server', // visible: describe the symptom, never the fix
  summary: 'Every keystroke sends a request, and old answers overwrite new ones.',
  difficulty: 'beginner', // 'beginner' | 'intermediate' | 'advanced'
  minutes: 30,
  tags: ['search', 'network', 'tanstack-query'], // shown on the home page: the area, never the fix
  verification: 'automated', // 'automated' | 'mixed' (some goals are checked manually with the HUD)
  helpfulToKnow: ['4a'], // knowledge links only, never code dependencies
  api: { latencyMs: [100, 900], errorRate: 0 }, // defaults for this exercise
});
```

### 6.2 Problem entry
`problem/index.tsx` default-exports the exercise root. The root creates its own providers (QueryClient, store, nested routes). Nothing is shared with other exercises except `shared/`.

### 6.3 The contract
Each README has a **"Contract (don't change these)"** section listing what the checks rely on:
- `useRenderTracker('Name')` calls in specific components
- `trackWork('name')` calls around specific functions
- `data-testid` / roles of specific elements
- the default export of `problem/index.tsx`

Keep the contract small. Everything else is free to change.

The README keeps the list collapsed. In the code, each contract line has a `// Keep: <why>` comment, so learners see what to keep where they edit (enforced by the smoke test).

### 6.4 Checks
```ts
// checks.ts
export function defineChecks(load: () => Promise<{ default: React.ComponentType }>) {
  describe('2a · The search box that floods the server', () => {
    it('sends at most 2 search requests while typing "wireless headphones"', async () => { /* … */ });
    it('shows results for the final query only', async () => { /* … */ });
  });
}
// checks.test.tsx: what `pnpm check 2a` runs
defineChecks(() => import('./problem'));
// solutions/<approach>/solution.test.tsx: run by `pnpm verify:problems` and CI
defineChecks(() => import('./index'));
```
- Failure messages show **measured vs goal**, e.g. `ProductRow commits while typing: 20000 (goal: 0)`.
- Vitest config separates the suites: `pnpm test` runs only infra + smoke tests; `pnpm check <id>` runs one `checks.test.tsx`; `pnpm verify:problems` runs all checks (expecting failures) and all solution tests (expecting passes).

### 6.5 Exercise README template (exact headings and order)
```md
# 2a · The search box that floods the server
> ⏱ 30 min · 🟢 Beginner · ✅ Automated checks

## Scenario            — the story, 2–4 sentences
## Symptom             — what the user feels; what to try in the browser
## Your goal           — table: Check | Goal | (what the problem measures today)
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
Use the Problem/Solution switch in the HUD, or open `solutions/` (each has a NOTES.md).
```

**Translations.** An optional `README.es.md` (Spanish, Spain) follows the same template with Spanish headings, plus `translations.es` in `meta.ts`. Only instructions and HUD/app labels are translated; code and check output stay in English. Details in CONTRIBUTING.md.

**Visibility rules**
- Everything outside `<details>` must not name the fix: no library names that are the answer, no hook names that are the answer, no technique names that are the answer (e.g. in 2a, visible text never says "debounce").
- Module READMEs may name the module's techniques in general (that's the module's topic), but never say which exercise uses which.

**Hint rules.** Exactly 3 hints, each giving away a bit more than the one before:
1. **Where to look:** which HUD panel or DevTools view to open and what to do in the UI to see the problem.
2. **The cause:** what is actually going wrong, in plain words.
3. **The direction:** the shape of the fix, without code and without naming a library.

Example (2a):
1. "Open the request log in the HUD and type *wireless*. Count the requests and watch the order the answers arrive in."
2. "Two problems: every keystroke sends a request, and a slow old answer can arrive after a fast new one and overwrite it."
3. "Wait until the user pauses before searching, and make sure only the answer to the latest search can reach the screen."

**Tools & approaches** lists the options (libraries and patterns) that apply, without saying which one solves it or how. Example (2a): debounce (a hand-written hook or TanStack Pacer), the search term in the TanStack Query key, `AbortController`, `placeholderData: keepPreviousData`.

### 6.6 Solutions
Each `solutions/<approach>/` has:
- `index.tsx`: a full copy of the fixed exercise (copy every file it needs into this folder; never import from `../../problem`)
- `meta.ts`: `{ title, summary }`
- `NOTES.md`: what changed and why; why it passes; trade-offs; when to choose it over the other solutions; before/after numbers as measured in the HUD (approximate, with machine + throttling noted)
- `solution.test.tsx`

---

## 7. Shared infrastructure

### 7.1 Fake backend (MSW)
- One in-memory DB seeded from `shared/data`. It is **reset whenever an exercise mounts** (including when the switch changes version) and before each test.
- Shared REST endpoints under `/api/*` (products, orders, users, me, posts, likes, feed, notes, dashboard, search, analytics, instruments). Exercises may add their own in `handlers.ts`.
- Global config (set by `meta.api`, changeable from the HUD, settable in tests):
  - `latencyMs`: a number or `[min, max]` (random, seeded)
  - `errorRate`: 0–1, plus `failNext(n)` for tests
- **Request log**: every handled request is recorded (method, path, query, status, duration). The HUD and tests both read it.
- Mutation handlers apply requests **in arrival order** (so out-of-order bugs are real, e.g. 5b).
- Must work on GitHub Pages (base path), StackBlitz and Codespaces.

### 7.2 Seeded data
Deterministic generators (`faker.seed`), created lazily per exercise and cached: products (2,000 and 10,000), orders (10,000), users (200), posts (500), feed (infinite, deterministic per cursor), log lines (20,000), article (40 sections), notes, instruments (2,000).

### 7.3 Fake live price stream
`shared/api/stream.ts`: `createPriceStream({ seed, messagesPerSecond, maxUpdatesPerMessage })` returns `{ subscribe(cb) => unsubscribe, latest(id) }`. It is timer-based, so Vitest fake timers drive it in tests. No real WebSocket needed.

### 7.4 Perf instrumentation
- `useRenderTracker(name)` counts **committed renders** (increment in a `useLayoutEffect` without deps). It writes to a plain mutable registry and **must not cause React renders**.
- `trackWork(name, fn)` counts calls of a function.
- `simulateWork(ms)` stands in for real CPU cost; it is 0 in tests.
- Registry API: `commits(name)`, `calls(name)`, `reset()`, `snapshot()`.

### 7.5 Perf HUD
- A floating panel rendered in a **separate React root** (so it never affects the exercise's measurements). It reads registries by polling every 250 ms.
- Shows:
  - render commits per tracked component (since last reset)
  - requests: count + last 20 (method, path, latency, status)
  - FPS
  - long tasks (Chromium)
  - INP / slowest interaction (`web-vitals`, `reportAllChanges`)
- Controls:
  - **Problem / Solution switch** (§5.2), with a picker when there are several solutions
  - latency preset (0 / 150 / 600 / 1500 ms / random)
  - error rate
  - reset counters
- Keyboard shortcut to show/hide (`Alt+P`). Remember position and open state in `localStorage` (wrapped in try/catch).
- Small banner: "Tip: enable 4× CPU throttling in DevTools → Performance."

### 7.6 App shell
- **Home page:** curriculum grouped by module (title, summary, difficulty, minutes, tags), plus local progress (✓ when the learner marks it done; localStorage).
- **Exercise page:** the exercise on the left. A collapsible side panel renders the exercise README (markdown), with its `<details>` blocks still collapsed, so learners don't need to switch windows.
- Navigating directly to an exercise URL (including `?v=solution:<approach>`) on a fresh load must work.

### 7.7 Test utilities (`shared/test`)
- Global setup: MSW `setupServer`, DB reset, registry reset, `simulateWork` → 0.
- `renderExercise(load, { path?, api? })` renders inside a MemoryRouter and returns `{ user, perf, api }`. User-event works with fake timers.
- `mockLayout({ viewport: { width, height }, itemSize? })` gives jsdom fake element sizes so virtualizers work. Verify it with TanStack Virtual. If jsdom can't make module 3 checks reliable, use **Vitest Browser Mode** for those exercises only, and document it (including whether it works in StackBlitz).
- `simulateScroll({ target, to, durationMs, intervalMs })`.
- Matchers/helpers that print measured vs goal.

### 7.8 Scripts (package.json)
`dev`, `build`, `preview`, `lint`, `typecheck`, `test` (infra + smoke tests only), `check <id>`, `check --all` (table of ✓/✗ for every exercise: the learner's progress view), `reset <id>`, `new:exercise`, `verify:problems`.

`pnpm check` output is friendly: one line per goal with measured vs goal, and a short celebration line when everything passes, followed by "Compare with the solutions using the switch in the HUD."

### 7.9 React Compiler
- Install and configure with `compilationMode: 'annotation'`, so only code with the `"use memo"` directive is compiled. Verify where the directive may go (function- or module-level) in current docs.
- Env flag `REACT_COMPILER=all pnpm dev` (and in tests) compiles everything, so learners can experiment with what the compiler does and doesn't fix.
- Problem code must be compiler-compatible (follows the Rules of React).
- Lint: problem and solution code must pass lint **without** disable comments. If a planted problem trips a lint rule, redesign the problem (a lint error would give away the answer).

---

## 8. Curriculum (v1)

Seven modules (Module 7 added later), 2–3 exercises each, 30–60 minutes per exercise. Numbers below are starting targets. Calibrate them so the problem clearly fails and every listed solution clearly passes.

The solution names and techniques below are for the builder. In READMEs they appear only inside the collapsed sections (§6.5).

### Module 1 · Re-renders

**1a · Typing re-renders the whole table** (beginner, 30 min)
- Scenario: a products admin page. A "Quick add product" form (name, price) sits above a 2,000-row `ProductTable`. The form's state lives in the page component. Rows format prices with `Intl`, show stock badges and a small SVG sparkline.
- Goals: typing 10 characters in the form → `ProductRow` commits = 0 and `ProductTable` commits = 0. The form still works (submitting adds a row).
- Solutions: `colocate-state` (move state into the form); `composition` (children as props, for when the state must stay high); `memo-table` (works, but NOTES explain why colocation is better).

**1b · A ticking context re-renders the app** (intermediate, 40 min)
- Scenario: `AppContext` holds `{ user, theme, cartCount, unreadCount, now }`. `now` updates every second for a header clock, and `unreadCount` is polled. Consumers: Header, Sidebar, ProductGrid (300 `ProductCard`s), Footer.
- As built (2026-12-13): `unreadCount` is not polled (a bell button clears it), to keep the exercise about the clock. No requests.
- Goals: over 5 clock ticks (fake timers): `ProductCard` = 0, `Sidebar` = 0, `Clock` ≥ 5. Toggling the theme still updates themed components.
- Solutions: `split-contexts` (+ memoized provider values); `external-store` (fast values in a `useSyncExternalStore` store or a small Redux slice with selectors); `colocate-clock`.

**1c · memo that doesn't work, and the React Compiler** (intermediate, 45 min)
- Scenario: `memo(ProductCard)` in a grid, but the parent passes inline callbacks, inline style objects and a fresh `formatOptions` object. Clicking "Add to cart" updates a cart badge whose state lives in the grid's parent.
- Goals: clicking "Add to cart" on any card → `ProductCard` commits = 0, and the cart badge shows the new count.
- Solutions: `manual-memo` (stable callbacks, constants moved outside the component, primitive props); `react-compiler` (add `"use memo"`, change nothing else). NOTES compare the two and include a sidebar: "useMemo that does nothing (and how to spot it)".
- Verify the compiler solution truly passes. If it doesn't, adjust the scenario (not the checks) and document what the compiler couldn't optimize.
- This exercise's title names `memo` and the compiler on purpose: they are the topic, not the fix.

### Module 2 · Input responsiveness

**2a · The search box that floods the server** (beginner, 30 min)
- Scenario: product search. Each keystroke calls `GET /api/search?q=`, with seeded random latency of 100–900 ms, so responses arrive out of order.
- Goals: typing "wireless headphones" with 40 ms between keys → ≤ 2 search requests. After typing stops, the results match the final query (no stale overwrite). Results don't flash empty between queries.
- Solutions: `debounced-value-hook` (hand-written `useDebouncedValue` + TanStack Query, where the query key per term prevents races + `placeholderData: keepPreviousData`); `pacer` (TanStack Pacer + `signal` from the queryFn for cancellation).

**2b · Filtering 20,000 lines makes typing sticky** (intermediate, 40 min, verification: mixed)
- Scenario: a log viewer filters 20,000 lines on the client and highlights matches. It shows at most 500 matches, so DOM size isn't the issue. Filtering + highlighting runs on every keystroke.
- Automated goals: typing `Timeout` → keystroke commits that also render `LogList` = 0 (counted with `onCommit`, a `<Profiler>` in `renderExercise`); the input shows exactly what was typed; the final list matches the final query.
- As built (2026-12-13): each row parses its message (`simulateWork(0.4)` stands in for a structured-log parser), so the work is spread over 500 components and concurrent rendering can yield. Problem ≈ 440 ms INP with 4× throttling (≈ 270 ms without), solutions ≈ 25 ms. The log messages are realistic per service (2b is their only user).
- Manual goal (HUD): INP < 200 ms while typing with 4× CPU throttling.
- Solutions: `deferred-value` (`useDeferredValue` + memoized list); `transition` (`useTransition`); NOTES explain why debounce is a worse fit here (fixed delay vs adapting to the device's speed).

**2c · Scroll tracking that never stops** (intermediate, 40 min)
- Scenario: a long article (40 sections). A scroll listener (1) sends `POST /api/analytics` with the scroll depth on **every** scroll event and (2) stores reading progress in `ArticlePage` state, re-rendering the heavy `ArticleBody` on every scroll.
- Goals: during 3 s of continuous scrolling (an event every 10 ms):
  - analytics requests ≥ 2 and ≤ 4. Reporting must continue *during* scrolling, so a debounce fails this check on purpose.
  - the last reported depth = the final depth (trailing call).
  - `ArticleBody` commits = 0.
- Solutions: `pacer-throttle` (`useThrottledCallback` + progress moved into a `ProgressBar` component); `hand-written-throttle` (with trailing edge) + a CSS scroll-driven animation for the progress bar (zero JS; note browser support).

### Module 3 · Long lists

**3a · 10,000 rows in the DOM** (beginner, 35 min)
- Scenario: an orders table with 10,000 rows, a fixed 40 px row height and sortable columns.
- Goals: DOM rows (`[data-testid="order-row"]`) ≤ 100 at any time. After scrolling to row 5,000, that row is in the DOM. Sorting still covers all 10,000 rows.
- Contract: the scroll container has `data-testid="list-viewport"`; rows have `data-index`.
- Solutions: `tanstack-virtual`; `pagination`. NOTES discuss `content-visibility: auto` (it helps paint but doesn't reduce DOM size, so it doesn't pass) and react-window.

**3b · An infinite feed that never stops growing** (advanced, 60 min)
- Scenario: an activity feed with variable-height items, loaded 50 at a time from `GET /api/feed?cursor=`. A scroll listener loads more and fires duplicate requests when scrolling fast. All loaded items stay in the DOM.
- Goals: after loading 20 pages (1,000 items) → DOM items ≤ 60. Each cursor is requested exactly once. The next page is requested when within about 5 items of the end.
- Solutions: `infinite-query-virtual` (`useInfiniteQuery` + TanStack Virtual with `measureElement`); `sentinel-observer` (IntersectionObserver sentinel + virtualization). Variable heights may be partly a manual check: document it.

### Module 4 · Server state (TanStack Query)

**4a · Every component fetches its own copy** (beginner, 35 min)
- Scenario: product detail page. Breadcrumb, gallery, price box, stock badge, reviews summary and related products **each** fetch `/api/products/:id` with `useEffect`. Going to the list and back refetches everything and shows spinners.
- Goals: first visit → exactly 1 `GET /api/products/:id`. Going away and back within 60 s → 0 requests and no `[data-testid="loading"]`.
- Solutions: `query-options` (`queryOptions` + key factory + `staleTime`); `suspense` (`useSuspenseQuery` + Suspense boundary).

**4b · A spinner on every click** (intermediate, 40 min)
- Scenario: product list → detail. The detail page shows a full-page spinner for 800 ms every time.
- Goals:
  - hover or focus an item for ≥ 150 ms, then click → the detail renders with no loading indicator.
  - click immediately → name and price (from the list) show before the detail request resolves.
  - hovering 10 items quickly → ≤ 10 prefetch requests, and no duplicate request on click.
- Solutions: `prefetch-on-intent` (`prefetchQuery` on hover/focus with a small delay) + `placeholderData` from the list cache. NOTES cover `initialData` vs `placeholderData` and prefetching in route loaders.

**4c · A background refetch re-renders every widget** (intermediate, 40 min)
- Scenario: a dashboard with 8 widgets. The parent calls `useQuery(['dashboard'])` once (one large payload, `refetchInterval` 5 s) and passes derived objects down as props. Each refetch changes only `visitors`.
- Goals: after a refetch where only `visitors` changed → `VisitorsWidget` commits = 1 and the other 7 widgets = 0.
- Solutions: `select-per-widget` (each widget uses `useQuery` with `select`; requests are still deduplicated); `structural-sharing-memo` (pass the structurally shared sub-objects to memoized widgets).

### Module 5 · Mutations and perceived speed

**5a · The Like button that waits for the server** (intermediate, 40 min)
- Scenario: a posts feed. `POST /api/posts/:id/like` has 1,500 ms latency and sometimes fails.
- Goals:
  - the liked state and count update before the server responds.
  - when the server fails (`failNext(1)`), the UI rolls back and shows `role="alert"`.
  - after a rapid like → unlike, the final UI matches the server.
- Solutions: `cache-optimistic` (`onMutate` + rollback + invalidate on settle); `mutation-variables` (render from `useMutation` variables, no cache writes); `use-optimistic` (React 19 `useOptimistic` + action).

**5b · Autosave that loses text** (advanced, 50 min)
- Scenario: a notes editor that saves on every keystroke with `PUT /api/notes/:id`. Random latency of 100–1,200 ms means saves arrive out of order, and the server keeps whichever arrives last.
- Goals:
  - typing 40 characters quickly → ≤ 3 PUT requests.
  - the server's final content = the editor's content.
  - navigating away 100 ms after typing → the server content is still correct (flush on unmount/`pagehide`).
  - the status shows "Saving…" then "Saved".
- Solutions: `debounce-scope` (debounced `useMutation` + `scope: { id }` for serial saves + flush); `latest-wins` (debounce + AbortController/version number). Further reading: TanStack Query docs on mutations and mutation scopes.

### Module 6 · Shared data and live updates

**6a · Rename a user, three views disagree** (intermediate, 40 min)
- Scenario: a team page with a user list (`['users','list',filters]`), a detail side panel (`['users','detail',id]`) and a header chip for the current user (`['me']`). Saving a new name in the panel updates only the panel.
- Goals: after saving, the list, header and panel all show the new name, with at most 3 follow-up GET requests.
- Solutions: `invalidate-prefix` (key factory + `invalidateQueries`); `patch-cache` (`setQueriesData` on all lists + detail + me → 0 follow-up requests).
- The spoiler section states clearly: **no Redux needed. TanStack Query's cache is already the store.** Copying query data into Redux creates two sources of truth.

**6b · Live prices freeze the board** (advanced, 60 min)
- Scenario: a trading-style board with 2,000 instruments (all rendered; virtualization is out of scope here and wouldn't fix the checked numbers) plus `TopMovers` and `SectorTotals` widgets. The fake stream sends about 200 messages per second, each with 1–10 price updates. Every message calls `setQueryData(['instruments'], old => old.map(...))`, so every row and widget re-renders per message.
- Goals: run the stream for 1 s (fake timers), then:
  - total `InstrumentRow` commits ≤ total price updates (only changed rows re-render).
  - each widget commits ≤ 70 (at most about one per frame).
  - when the stream stops, every row shows `stream.latest(id)`.
- Solutions:
  - `query-batched`: stay in TanStack Query. Buffer messages, flush once per animation frame, store instruments by id, rows `select` their own entry.
  - `redux-normalized`: TanStack Query loads the first snapshot once. A `createEntityAdapter` slice then **owns** the live data (`setAll`, then batched `updateMany`). Rows `useSelector(selectById)`; widgets use memoized selectors.
- NOTES explain where the line is: solution A is fine at this scale; B scales when the same entities appear in many views and updates never stop. Also explain why handing ownership to Redux here is **not** the "copy query data into Redux" anti-pattern: Redux becomes the single owner of the live data, and the UI no longer reads the query.


### Module 7 · Client state (Redux Toolkit, Zustand, plain React)

Added after Phase 2 started (2026-12-13), at the user's request: practice Redux Toolkit normalization and Zustand where they are the right tool, on data the browser owns. Zustand is a dependency used **only** inside `zustand` solutions, with a store created per mount (`createStore` + `useStore` through context), never a module-level store.

**7a · One click re-renders the whole board** (beginner, 35 min)
- Scenario: a sprint planning board drafted in the browser: 300 task cards in 3 columns and a Team panel. The draft is nested (`columns[].tasks[]`, each task with a copy of its assignee). Every change does `structuredClone(draft)`, edits the copy and stores it.
- Goals: mark one task as priority → `TaskCard` commits ≤ 1; move one task to the next column → ≤ 1; rename a person with 30 tasks → ≤ 30, and all their cards show the new name.
- Solutions: `redux-entity-adapter` (tasks/members/columns entity slices, `selectById` per card); `normalized-reducer` (same shape in `useReducer`, copy the path, `memo` cards); `zustand` (store per mount, a selector per card).

**7b · Selecting a message re-renders the whole inbox** (intermediate, 45 min)
- Scenario: a mail client with 1,000 messages already in a Redux Toolkit store with `createEntityAdapter` (normalized). The Inbox shows 400 rows, a folder list with unread counts, bulk actions and a reading pane. `MessageList` selects `selectAll(state).filter(...)` (new array per action) and passes props to every row; `FolderList` builds a new counts object per action. React Redux's dev warning about unstable selectors shows in the console.
- Goals: select 3 messages → `MessageRow` ≤ 3 and `FolderList` = 0; open one unread message → `MessageRow` ≤ 1, `FolderList` ≤ 1, unread count drops; mark 3 selected as read → `MessageRow` ≤ 3, `FolderList` ≤ 1.
- Solutions: `memoized-selectors` (ids via `createSelector` + `resultEqualityCheck: shallowEqual`, memoized counts, `memo` rows selecting by id); `zustand` (store per mount, per-row selectors, `useShallow` for derived arrays/objects).

---

## 9. Capstone: "Slow Shop" (Phase 3, optional for learners)

- A realistic shop admin (dashboard, product list, search, product detail, favourites, live inventory) with **10 planted problems** drawn from all modules.
- The README lists only **user complaints** ("Search feels sticky", "Going back to the list takes forever"), never causes.
- One automated check per planted problem. `pnpm check capstone` prints a score (`7/10 fixed`).
- The learner's task includes deciding what to fix first by impact. The solution's NOTES show a suggested priority order and why.
- Self-contained: reuses only `shared/`, never exercise code.

---

## 10. Docs and community files

- **README.md (root):**
  - one-line pitch + a GIF placeholder
  - badges: "Open in StackBlitz" (`https://stackblitz.com/github/<OWNER>/<REPO>`) and "Open in GitHub Codespaces"
  - quick start (online and local)
  - how it works (feel → measure → fix → verify → compare)
  - curriculum table (id, title, difficulty, minutes, link)
  - the HUD and the Problem/Solution switch
  - commands
  - how to work (§5.3), including a short "please try before peeking" note
  - React Compiler note
  - FAQ (why no StrictMode, why CPU throttling, why counts instead of milliseconds)
  - contributing, license
- **Module READMEs:** what the module covers, its exercises, key ideas in 5–8 bullets.
- **CONTRIBUTING.md:** principles (§2), exercise anatomy (§6) including the visibility and hint rules (§6.5), definition of done (§12.2), one PR per exercise containing problem, checks, README and solutions, `pnpm new:exercise`.
- **CLAUDE.md:** a short version of §2, §5, §6 and §12.2 for future Claude Code sessions.
- Issue templates (bug, propose an exercise), PR template with the definition-of-done checklist, CODE_OF_CONDUCT.md, LICENSE (MIT).

---

## 11. CI/CD

- **ci.yml** (push + PR on `main`): install → lint → typecheck → build → `pnpm test` (infra + smoke: every exercise and every solution renders, every `meta.ts` is valid, every README has the required headings and collapsed spoiler sections) → `pnpm verify:problems` (every problem **fails** its checks and every solution **passes**).
- **pages.yml:** on push to `main`, build with the correct base path and deploy to GitHub Pages. This is the public demo with the before/after switch, useful for social posts. Make sure the MSW worker URL respects the base path.

---

## 12. Build plan

### 12.1 Phases
- **Phase 1: Foundation + 3 pilot exercises.** Scaffold, shared infrastructure (§7), app shell, HUD with the switch, scripts, CI, devcontainer, docs skeletons, CLAUDE.md, `new:exercise` template, then **1a, 2a, 3a** with their solutions. **Stop and report** with: what was built, any decisions made, anything that deviated from this spec and why, and the exact commands to publish.
- **Phase 2: Remaining exercises.** In order: 1b, 1c, 2b, 2c, 3b, 4a, 4b, 4c, 5a, 5b, 6a, 6b. Commit per exercise. Stop after each module for review.
- **Phase 3: Capstone + polish.** Capstone, Pages deploy, StackBlitz + Codespaces check, README curriculum table filled in, GIF placeholders listed for the author to record.

### 12.2 Definition of done (per exercise)
- [ ] Problem renders, looks realistic, and its slowness is noticeable in the browser with 4× CPU throttling (state the expected HUD numbers in the README).
- [ ] Lint + typecheck pass with no disable comments in `problem/` or `solutions/`.
- [ ] `pnpm check <id>` fails on the problem, with measured-vs-goal messages.
- [ ] Every listed solution passes, each with `NOTES.md`, and shows up in the HUD switch.
- [ ] README follows §6.5 exactly: 3 hints in the where-to-look → cause → direction order; spoiler sections collapsed; no visible text names the fix; the contract is complete and minimal.
- [ ] Works when opened directly by URL on a fresh load (problem and each solution); no dependency on other exercises.
- [ ] `pnpm verify:problems` passes.

### 12.3 Conventions
- Conventional Commits, e.g. `feat(ex-2a): add search flooding exercise`, `feat(ex-2a): add pacer solution`, `chore(infra): …`.
- Before Phase 1: if `<OWNER>/<REPO>` is still a placeholder, ask the author.

### 12.4 Publishing steps (for the author, after Phase 1)
```bash
git remote add origin git@github.com:<OWNER>/<REPO>.git
git push -u origin main
```
Then enable GitHub Pages (source: GitHub Actions) and Discussions.

---

## 13. Out of scope (v1) and decisions log

Out of scope for v1 (possible v2 modules):
- a dedicated "measure first" module (measuring is taught inside every exercise instead)
- request waterfalls (race conditions appear in 2a and 5b only)
- bundle size / code splitting
- Web Workers
- Next.js / React Server Components
- translations

Decisions:
1. Single Vite app, not a monorepo: one install, works in online editors.
2. One branch. Solutions live on `main` next to `problem/`, so the repo works as-is in StackBlitz and Codespaces and the HUD switch works for everyone.
3. Spoilers are handled by the READMEs, not by git: hints and spoiler sections are collapsed, and visible text never names the fix.
4. Checks count; they never time.
5. React Compiler in annotation mode; `REACT_COMPILER=all` to experiment.
6. No StrictMode around exercises.
7. Module 6: TanStack Query is the default store for server data. Redux appears only as solution B of 6b, where the client owns fast-changing live data.
8. Exercises are independent; "Helpful to know" links are knowledge only.
