# Project Governance & Workflow Protocols — Lab 05 (`project-rules.md`)

> **MANDATORY ENGINEERING GOVERNANCE CONTRACT**
> This document defines the non-negotiable architectural mandates, 4-Stage Contract-First workflow, atomic Git commit policies, verification gates, and evidence governance for **Lab 05 — Part 1 (Exercises 0.1 & 0.2)** built cumulatively on the **Lab 04 (`Ex 1.1 → Ex 1.2 → Ex 1.3`)** baseline.
>
> Companion Documents:
> - [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md) — Verified repository architecture, directory tree, data flow, and route map.
> - [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md) — Milestone breakdown (`G0`–`G8`) executing the 4-Stage Contract-First Loop.
> - [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md) — Root-cause audit of Lab 4 & Lab 5 AI failure modes and verification matrix.

---

## 1. Strict 4-Stage Contract-First Loop

All feature work and refactoring across Lab 4 and Lab 5 must execute the **Strict 4-Stage Contract-First Loop**:

```text
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   [1] CONTRACT   │ ──► │  [2] FAIL TEST   │ ──► │  [3] IMPLEMENT   │ ──► │   [4] REFACTOR   │
│  Define reducers,│     │  Verify failing  │     │  Write minimal   │     │  Modularize CSS  │
│  contexts, props │     │  state, lint or  │     │  pure code to    │     │  & keep build/   │
│  & route specs   │     │  layout defect   │     │  satisfy contract│     │  lint gates green│
└──────────────────┘     └──────────────────┘     └──────────────────┘     └──────────────────┘
```

### Stage Protocol
1. **`[1] Contract` — Define API, Context, Component & Layout Specifications**:
   - Declare exact identifiers (`appReducer`, `AppStateContext`, `AppDispatchContext`, `AppProvider`, `useAppState`, `useAppDispatch`, `ThemeToggle`, `EvidenceGrid`, `EvidenceCard`, `EvidencePage`, `MOCK_CLIPS`), route contracts (`/`, `/people`, `/people/:id`, `/validation`, `/evidence`, `*`), and layout breakpoints (`@container evidence` at `480px` and `840px`, `44×44px` minimum targets).
2. **`[2] Fail Test` — Confirm Defect or Anti-Pattern Before Implementation**:
   - Reproduce or verify the failure condition (monolithic context re-renders, reducer side-effect double-firing under `<StrictMode>`, JSX `class=` warning, secondary `useEffect` slice flash, `useState()` undefined crash, rigid `800px` wrapper overflow).
3. **`[3] Implement` — Write Minimal, Pure Code Satisfying the Contract**:
   - Implement the minimal React + JS/TS solution while preserving 100% of inherited Lab 4 routes, components, and identifiers.
4. **`[4] Refactor` — Clean Code & Modularize Styles While Keeping Gates Green**:
   - Keep Lab 5 CSS modular in [`src/styles/lab5.css`](./src/styles/lab5.css) and [`src/index.css`](./src/index.css) without breaking [`src/App.css`](./src/App.css), and re-run `npm run lint` and `npm run build`.

---

## 2. Mandatory Lab 05 Architectural & Code Quality Rules

### 2.1. Pure Reducer Mandate (Exercise 0.1)
- Every reducer (`appReducer(state, action)` in [`src/context/appReducer.js`](./src/context/appReducer.js)) **MUST** be a strictly pure function `(state, action) => nextState`.
- **FORBIDDEN inside reducers**: mutating `state` properties or arrays in place, accessing or mutating `document` / `window`, reading or writing `localStorage`, scheduling timers, or dispatching network calls.
- Side-effects triggered by state transitions (such as syncing `document.documentElement.dataset.theme = state.theme`) **MUST** live inside `useEffect` inside [`AppProvider`](./src/context/AppProvider.jsx).

### 2.2. Split Context Rule (Exercise 0.1)
- Whenever a Context carries state that updates during live user interaction or data refreshes alongside a `dispatch` function, **MUST** split into two separate providers:
  - `AppStateContext` (`value={state}`)
  - `AppDispatchContext` (`value={dispatch}`)
- Dispatch-only components (such as [`ThemeToggle`](./src/components/ThemeToggle.jsx)) **MUST** subscribe exclusively via `useAppDispatch()` and be wrapped in `React.memo` so they never re-render when `theme` or `activeTab` changes.

### 2.3. Zero-`useEffect` Law for Derived State (Exercise 0.2)
- **FORBIDDEN**: storing derived values (`filteredClips`, `totalPages`, `startIdx`, `visibleItems`) in secondary `useState` hooks synchronized by `useEffect`, or calling `setPage(1)` inside a `useEffect` on tab changes.
- **MANDATORY**:
  - Compute derived values synchronously during the render pass (as in [`EvidenceGrid.jsx`](./src/components/EvidenceGrid.jsx) and [`EvidencePage.jsx`](./src/pages/EvidencePage.jsx)).
  - Initialize array state safely with `useState([])` and guard empty pagination denominators (`Math.ceil(clips.length / pageSize) || 1`).
  - Reset child pagination state on category changes declaratively using a React `key` prop (`<EvidenceTabView key={activeTab} ... />`).
  - Always bind stable unique entity keys (`key={clip._id}`), never `key={index}`.

### 2.4. Responsive Layout, JSX & Accessibility Standards (Exercises 0.1 & 0.2)
- **No Rigid `800px` Containers**: Never cap `#root` or `.app-container` at a fixed `800px` width; use `width: 100%; max-width: 100%; min-height: 100dvh;` with fluid `clamp(...)` padding.
- **CSS `@container` Queries & `cqi` Units**: Reusable grids (`.evidence-container` / `.grid-layout`) **MUST** use `container-type: inline-size` and `@container` breakpoints (`480px` → 2 columns, `840px` → 3 columns) with `cqi` spacing/typography.
- **Minimum `44×44px` Touch Targets**: Interactive buttons and nav links (`.nav-link`, `.lab5-toggle-btn`, `.lab5-tab-btn`, `.lab5-page-btn`) **MUST** enforce `min-width: 44px; min-height: 44px;`.
- **JSX & A11y Discipline**: Always use `className=` in JSX/TSX (never `class=`), preserve WAI-ARIA attributes (`aria-busy`, `aria-live`, `aria-label`, `role="tablist"`, `aria-selected`, `aria-current="page"`, `<dl>/<dt>/<dd>`), and never mutate `.current` during render (`react-hooks/refs`).

### 2.5. Non-Destructive Inheritance Rule (Lab 4 → Lab 5)
- **NEVER** delete, rename, or break inherited Lab 4 files, exported symbols, or routes (`/`, `/people`, `/people/:id`, `/validation` under the `Lab 4` nav link, and `*`).
- Keep Lab 4 stylesheets ([`src/App.css`](./src/App.css), [`src/PersonDetail.css`](./src/PersonDetail.css), [`src/Skeleton.css`](./src/Skeleton.css)) intact and layer Lab 5 rules cleanly via [`src/styles/lab5.css`](./src/styles/lab5.css).

---

## 3. Atomic Conventional Commits

Every milestone or documentation update must be recorded as an isolated, atomic Git commit using Conventional Commits syntax:

```text
chore: migrate Lab 4 Exercise 1.3 codebase as Lab 5 baseline
feat(ex0.1): implement pure appReducer, split AppStateContext/AppDispatchContext, and dataset.theme sync
feat(ex0.2): add zero-useEffect pagination in EvidenceGrid with useState([]) and clip._id keys
style(ex0.2): replace rigid containers with 100dvh, CSS @container units, and 44x44px touch targets
docs(lab5): update governance, structure, task decomposition, and AI failure audit for Ex 0.1 & 0.2
feat(sprint1): build #JusticeForHimassTanVuu evidence dashboard shell and verify ThemeToggle render isolation
```

### Commit Hygiene Rules
- **One Scope Per Commit**: Isolate migration, Ex 0.1 logic, Ex 0.2 pagination, Ex 0.2 CSS, and Lab 5 documentation into dedicated commits.
- **Pre- and Post-Commit Verification**: Inspect `git status --short` before staging, stage explicit file paths when unrelated edits exist, and inspect `git log --oneline` after committing.
- **Relative Documentation Links**: All companion links inside `.md` documentation files must use relative `./...` paths (no machine-local `file://` URLs or Lab 4 folder paths).

---

## 4. Mandatory Verification Gates

No milestone or documentation commit may be finalized until these verification gates pass:

| Gate # | Verification Gate | Command / Method | Required Passing Criterion |
| :---: | :--- | :--- | :--- |
| **Gate 1** | **TypeScript & Production Bundle** | `npm run build` (`tsc -b && vite build`) | Exit code `0`; `dist/assets/PersonDetail-*.js` & main bundle build cleanly. |
| **Gate 2** | **Static Analysis & Linting** | `npm run lint` (`eslint .`) | Exit code `0` (`0 errors, 0 warnings`). |
| **Gate 3** | **JSX `class=` & Anti-Pattern Audit** | `grep -rn 'class=' src/` & code review | `0` JSX/TSX `class=` typos; pure `appReducer`; zero `useEffect` in `EvidenceGrid`. |
| **Gate 4** | **Lab 4 Regression Check** | Route & component check | `/`, `/people`, `/people/:id` (`React.lazy` + `Skeleton` + `NotFoundState`), and `/validation` (`Lab 4`) remain fully functional. |
| **Gate 5** | **Lab 5 Ex 0.1, Ex 0.2 & Sprint 1 Profiler Check** | DOM / Console / React DevTools Profiler (`http://localhost:5173/`) | `data-theme` toggles `dark` ↔ `light` once per click under `<StrictMode>`; `ThemeToggle` records **"Did not render"** in React DevTools Profiler on `page` shifts (`1 → 2 → 3`) and tab switches; pagination resets via `key={activeTab}`; `@container evidence` switches 1/2/3 cols; buttons ≥ `44×44px`. |
| **Gate 6** | **Documentation Link Hygiene** | `grep` check on `*.md` | Zero stale `Lab04_Exercise1.3` paths or `file://` links inside markdown docs; all cited file names and commit hashes verified from workspace. |
| **Gate 7** | **Scope Isolation Check** | `git status --short` & `git diff --staged --name-only` | Only files belonging to the current atomic commit are staged. |

---

## 5. AI Collaboration & Evidence Governance

1. **Inspect Before Acting**: Read actual files (`package.json`, `src/App.tsx`, `git log --oneline`) before writing code or documentation.
2. **Zero Fabrication Tolerance**: Never fabricate commit hashes, package versions, file paths, or runtime test results. If a live browser check could not run (e.g., Chrome remote debugging disabled), report the exact limitation honestly and record only verified CLI/source/server checks.
3. **Documentation Synchronization**: Keep [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md), [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md), [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md), and [`project-rules.md`](./project-rules.md) aligned with the current codebase.

---

## 6. Git Safety Protocol

Before any Git command, inspect repository state:

```bash
git status --short
git branch --show-current
git log --oneline -10
```

### Forbidden Destructive Commands
- **FORBIDDEN**: `git reset --hard`
- **FORBIDDEN**: `git clean -fd`
- **FORBIDDEN**: `git checkout -- .` / `git restore .` (when uncommitted changes exist)
- **FORBIDDEN**: `git commit --amend` (on historical commits)
- **FORBIDDEN**: `git rebase` / `git push --force`
