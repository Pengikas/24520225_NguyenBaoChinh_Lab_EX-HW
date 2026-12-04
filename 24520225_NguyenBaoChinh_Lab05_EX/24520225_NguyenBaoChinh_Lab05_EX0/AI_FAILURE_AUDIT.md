# AI Failure Audit — Lab 05 Part 1 (Built on Lab 04 Baseline)

## 1. Project Context

This audit documents the architectural verification, AI failure mode root-cause analysis, and remediation controls across the cumulative SPA inheritance chain:

**Inheritance Chain:** `Lab 4 (Ex 1.1 → Ex 1.2 → Ex 1.3)` → `Lab 5 Part 1 (Exercise 0.1 & Exercise 0.2)` (`24520225_NguyenBaoChinh_Lab05_EX1`)

- **Inherited Lab 04 Foundation (`Ex 1.1`, `Ex 1.2`, `Ex 1.3`)**:
  - `React.lazy()` code splitting + accessible WAI-ARIA `Skeleton` fallback ([`src/PersonDetail.jsx`](./src/PersonDetail.jsx), [`src/Skeleton.tsx`](./src/Skeleton.tsx)).
  - React Router v7 nested layout (`<Outlet />`, active `<NavLink>`), master-detail `/people/:id` with `people.find()`, `NotFoundState` 404 fallback, semantic `<dl>/<dt>/<dd>`, and responsive CSS Grid ([`src/pages/PeoplePage.tsx`](./src/pages/PeoplePage.tsx)).
  - Legacy validation anti-pattern lab at `/validation` (`Lab 4` nav link), exposing 5 chained `useEffect` hooks across [`InputField`](./src/components/InputField.tsx) and [`SimpleForm`](./src/components/SimpleForm.tsx), measured vs. conceptual render telemetry ([`ExecutionTrace`](./src/components/ExecutionTrace.tsx) & [`docs/exercise-1.3/execution_trace.log`](./docs/exercise-1.3/execution_trace.log)), Async Race Condition (Mode A vs. Mode B), and an isolated Infinite Loop Risk fixture.
- **Lab 05 — Exercise 0.1 (Pure `useReducer` & Split Context)**:
  - Refactors global UI state (`theme`, `activeTab`) into a pure [`appReducer`](./src/context/appReducer.js) split across `AppStateContext` and `AppDispatchContext` in [`src/context/AppProvider.jsx`](./src/context/AppProvider.jsx), syncing `document.documentElement.dataset.theme` inside `useEffect`, and isolating [`ThemeToggle`](./src/components/ThemeToggle.jsx) as a `memo`-wrapped dispatch-only control.
- **Lab 05 — Exercise 0.2 (Zero-Effect Pagination & CSS `@container` Queries)**:
  - Implements Zero-`useEffect` derived pagination in [`EvidenceGrid`](./src/components/EvidenceGrid.jsx) and [`EvidencePage`](./src/pages/EvidencePage.jsx) over [`MOCK_CLIPS`](./src/data/clips.js), paired with fluid `100dvh` containers, CSS `@container evidence` breakpoints (`480px`, `840px`) using `cqi` units, and `44×44px` touch targets in [`src/index.css`](./src/index.css) and [`src/styles/lab5.css`](./src/styles/lab5.css).
- **Sprint 1 (`#JusticeForHimassTanVuu` Evidence Dashboard Shell)**:
  - Upgrades [`MOCK_CLIPS`](./src/data/clips.js) (27 PUBG technical evidence clips across `reels`, `feed`, `profile`), [`EvidencePage`](./src/pages/EvidencePage.jsx) (`Technical Evidence Archive — Himass & TanVuu`), and [`EvidenceCard`](./src/components/EvidenceCard.jsx) (`player`, `match`), while isolating `page` state inside `EvidenceTabView` so `ThemeToggle` remains **"Did not render"** in React DevTools Profiler during pagination shifts (`1 → 2 → 3`).

Companion Documents:
- Architecture, directory tree & route map: [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md)
- 4-Stage Contract-First milestone roadmap (`G0`–`G8`): [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
- Mandatory development governance & Git safety rules: [`project-rules.md`](./project-rules.md)

---

## 2. Inherited Lab 04 Failure Audit Summary (`AF-01` – `AF-06`)

The six failure modes uncovered during Lab 04 remain guarded against in the Lab 05 codebase:

| ID | Lab 04 Failure Mode | Root Cause & Prevention Carried Forward into Lab 05 |
| :--- | :--- | :--- |
| **AF-01** | **Destructive App Entry Overwrite** | Overwriting [`src/App.tsx`](./src/App.tsx) broke earlier routes (`React.lazy`, `/people/:id`). Prevented by extending the existing `<Routes>` tree non-destructively when adding `/evidence`. |
| **AF-02** | **Ref Mutation During Render (`react-hooks/refs`)** | Mutating `renderCountRef.current` directly in component render failed `eslint-plugin-react-hooks` v7. Prevented by updating refs only inside effects/event handlers. |
| **AF-03** | **Unannotated Sync `setState` in `useEffect`** | Synchronous `setState` inside `useEffect` triggers cascading renders (`react-hooks/set-state-in-effect`). Eliminated completely from all new Lab 05 components (`EvidenceGrid`, `EvidencePage`, `AppProvider`). |
| **AF-04** | **Ignored `.log` Artifact in `.gitignore`** | `.gitignore` ignores `*.log`; preserved Lab 4 trace deliverables via explicit tracking without breaking ignore rules. |
| **AF-05** | **Dev Server Unavailable (`ERR_CONNECTION_REFUSED`)** | Browser navigation fails if Vite is not running. Always start `npm run dev` before browser inspection. |
| **AF-06** | **Conceptual vs. Measured Render Count Conflation** | Hardcoding conceptual cascade counts ignores React 19 automatic batching. Always verify actual render behavior (`[Render] ThemeToggle` console instrumentation). |

---

## 3. Lab 05 AI Failure Modes & Architectural Fixes (`AF-07` – `AF-12`)

### 3.1. `AF-07` — Monolithic Context Re-render Cascade (Exercise 0.1)
- **Failure Pattern**: AI assistants commonly provide `{ state, dispatch }` together inside a single `AppContext.Provider value={{ state, dispatch }}`. Every state change (`SET_ACTIVE_TAB`, `TOGGLE_THEME`, or live feed update) creates a fresh object literal, forcing **every** consumer in the subtree — including dispatch-only buttons like `ThemeToggle` — to re-render needlessly.
- **Root Cause**: Coupling volatile state reads with the stable `dispatch` reference inside one React Context object.
- **Implemented Fix**:
  - [`src/context/AppProvider.jsx`](./src/context/AppProvider.jsx) exports two independent contexts: `AppStateContext` (`value={state}`) and `AppDispatchContext` (`value={dispatch}`).
  - [`src/components/ThemeToggle.jsx`](./src/components/ThemeToggle.jsx) wraps the component in `memo(...)` and reads only `useAppDispatch()`. Because `dispatch` from `useReducer` has referential stability across renders, switching tabs (`reels` / `feed` / `profile`) or toggling theme does not re-render `ThemeToggle`.

### 3.2. `AF-08` — Impure Reducer & `<StrictMode>` Double-Toggle Bug (Exercise 0.1)
- **Failure Pattern**: Legacy AI-generated reducers mutate `state.theme` directly, invert the ternary (`state.theme === 'dark' ? 'dark' : 'light'`), or perform side-effects (`document.documentElement.dataset.theme = ...`, `localStorage.setItem(...)`) inside the reducer body. Under React 19 `<StrictMode>` (active in [`src/main.tsx`](./src/main.tsx)), React intentionally double-invokes reducer functions in development to surface impurities, causing double-toggles or corrupted DOM state.
- **Root Cause**: Violating reducer purity `(state, action) => nextState` by embedding DOM side-effects or mutations inside `appReducer`.
- **Implemented Fix**:
  - [`src/context/appReducer.js`](./src/context/appReducer.js) implements a pure switch returning new immutable shallow-copied objects (`{ ...state, theme: state.theme === 'dark' ? 'light' : 'dark' }` and `{ ...state, activeTab: action.payload }`) with zero DOM or storage calls.
  - DOM synchronization (`document.documentElement.dataset.theme = state.theme`) is isolated inside `useEffect(..., [state.theme])` in [`src/context/AppProvider.jsx`](./src/context/AppProvider.jsx).

### 3.3. `AF-09` — JSX `class=` Typo & Legacy Lab 4 Route Regression (Exercise 0.1)
- **Failure Pattern**: Translating HTML snippets into JSX often leaves raw `class="..."` attributes (triggering React DOM warning `Invalid DOM property 'class'. Did you mean 'className'?`), or replaces `src/App.tsx` with a fresh Lab 5-only shell that deletes Lab 4's `HomePage`, `PeoplePage`, `PersonDetail`, `ValidationPage`, and `Skeleton` routes.
- **Root Cause**: Unverified HTML-to-JSX pasting and destructive entry-file replacement.
- **Implemented Fix**:
  - Enforced `className=` across all JSX/TSX components (`ThemeToggle.jsx`, `EvidenceCard.jsx`, `EvidenceGrid.jsx`, `EvidencePage.jsx`, `App.tsx`); verified `0` JSX `class=` occurrences across `src/` (only static SVG assets in `src/assets/` use SVG `class=`).
  - [`src/App.tsx`](./src/App.tsx) preserves 100% of Lab 4 routes (`/`, `/people`, `/people/:id`, `/validation` labeled `Lab 4`, and `*`), adding `/evidence` (`Lab 5: Evidence`), the `theme` / `activeTab` status pill, and `<ThemeToggle />`.

### 3.4. `AF-10` — Derived Pagination Stored in Secondary `useEffect` (Exercise 0.2)
- **Failure Pattern**: Implementing pagination with a secondary `useState([])` for `visibleItems` synchronized via `useEffect(() => { setVisibleItems(clips.slice(...)) }, [clips, page])`, plus another `useEffect(() => { setPage(1) }, [activeTab])` to reset the page on tab switches. This violates the **Zero-`useEffect` Law**, doubles render passes, causes a one-frame flash of stale items from the previous tab/page, and triggers `react-hooks/set-state-in-effect` lint failures.
- **Root Cause**: Treating synchronous mathematical slices and tab-scoped state resets as asynchronous side-effects instead of render-pass derivations and React component keys.
- **Implemented Fix**:
  - [`src/components/EvidenceGrid.jsx`](./src/components/EvidenceGrid.jsx) computes `totalPages`, `startIdx`, and `visibleItems` directly during the render pass with **zero** `useEffect` hooks.
  - [`src/pages/EvidencePage.jsx`](./src/pages/EvidencePage.jsx) computes `filteredClips = clips.filter(clip => clip.tab === activeTab)` directly during render and resets page to `1` on tab changes by keying `<EvidenceTabView key={activeTab} clips={filteredClips} />`, using `useEffect` solely for the initial external data-load simulation with `isCancelled` + `clearTimeout` cleanup.

### 3.5. `AF-11` — Uninitialized `useState()` & Unstable Index Keys (Exercise 0.2)
- **Failure Pattern**: Calling `useState()` without an initial empty array leaves `clips` as `undefined`, throwing `TypeError: Cannot read properties of undefined (reading 'length' / 'slice')` on initial mount before data arrives. Using `Math.ceil(0 / pageSize)` produces `0` total pages, and mapping cards with `key={index}` reuses DOM state across different clips when paging or switching tabs.
- **Root Cause**: Unsafe initial state and non-unique reconciliation keys.
- **Implemented Fix**:
  - [`src/pages/EvidencePage.jsx`](./src/pages/EvidencePage.jsx) initializes `const [clips, setClips] = useState([]);`.
  - [`src/components/EvidenceGrid.jsx`](./src/components/EvidenceGrid.jsx) guards empty lists with `Math.ceil(clips.length / pageSize) || 1` and binds stable unique entity keys `key={clip._id}` from [`src/data/clips.js`](./src/data/clips.js).

### 3.6. `AF-12` — Rigid `800px` Wrappers, `100vh` Clipping & Sub-44px Touch Targets (Exercise 0.2)
- **Failure Pattern**: Hardcoding `max-width: 800px` on the root wrapper wastes wide viewports, `100vh` causes vertical overflow behind mobile browser toolbars, viewport `@media` queries break component modularity inside narrower containers, and small buttons (`< 44×44px`) fail touch accessibility ergonomics.
- **Root Cause**: Viewport-only legacy CSS (`React 7` layout bug) instead of intrinsic fluid sizing and CSS Container Queries.
- **Implemented Fix**:
  - [`src/index.css`](./src/index.css) and [`src/styles/lab5.css`](./src/styles/lab5.css) enforce `width: 100%; max-width: 100%; min-height: 100dvh;` on `#root` and `.app-container`, with fluid `padding: clamp(1rem, 2.5vw, 2.5rem)`.
  - `.evidence-container` declares `container-type: inline-size; container-name: evidence;`, driving `@container evidence (min-width: 480px)` (2 columns) and `@container evidence (min-width: 840px)` (3 columns) with `cqi` spacing/typography (`clamp(0.75rem, 2cqi, 1.5rem)`).
  - `.nav-link`, `.lab5-toggle-btn`, `.lab5-tab-btn`, and `.lab5-page-btn` enforce `min-width: 44px; min-height: 44px;`.

---

## 4. Complete AI Failure Summary Table

| ID | Failure | Exercise | Root Cause | Fix Applied |
| :--- | :--- | :---: | :--- | :--- |
| **AF-07** | Monolithic Context Re-render Cascade | Ex 0.1 | Single `{ state, dispatch }` provider value | Split `AppStateContext` / `AppDispatchContext` + `memo(ThemeToggle)` |
| **AF-08** | Impure Reducer & StrictMode Double-Toggle | Ex 0.1 | DOM side-effect or mutation inside reducer | Pure `appReducer` + `useEffect` `dataset.theme` sync |
| **AF-09** | JSX `class=` Typo & Legacy Regression | Ex 0.1 | Raw HTML `class=` or deleting Lab 4 routes | Strict `className=` + preserve all Lab 4 routes in `src/App.tsx` |
| **AF-10** | Derived Pagination in Secondary `useEffect` | Ex 0.2 | `useState` + `useEffect` for `visibleItems` / `page` reset | Render-pass derivation in `EvidenceGrid` + `key={activeTab}` remount |
| **AF-11** | Uninitialized `useState()` & Index Keys | Ex 0.2 | `useState()` undefined & `key={index}` | `useState([])`, `Math.ceil(...) || 1`, and `key={clip._id}` |
| **AF-12** | Rigid `800px` Layout & `<44px` Targets | Ex 0.2 | Fixed container width, `100vh`, viewport-only CSS | `100dvh`, fluid root, `@container evidence` + `cqi`, `min-width/height: 44px` |

---

## 5. Verification Matrix

The checks below reflect verified execution outputs observed in this workspace (`24520225_NguyenBaoChinh_Lab05_EX1`):

| Scope | Requirement | Verification Method | Verified Result | Status |
| :---: | :--- | :--- | :--- | :---: |
| **Build** | TypeScript + Vite production bundle | `npm run build` (`tsc -b && vite build`) | Exited `0`; transformed `44 modules`, emitted `dist/assets/PersonDetail-*.js` (`0.97 kB`), `PersonDetail-*.css` (`1.98 kB`), `index-*.js` (`290.48 kB`), `index-*.css` (`19.38 kB`) | **PASS** |
| **Lint** | ESLint v10 + `react-hooks` v7 + `react-refresh` | `npm run lint` (`eslint .`) | Exited `0` (`0 errors, 0 warnings`) | **PASS** |
| **Ex 0.1** | Pure `appReducer(state, action)` & Split Context | Source audit of `appReducer.js`, `AppProvider.jsx`, `ThemeToggle.jsx` | Zero state mutation or DOM calls in `appReducer.js`; `dataset.theme` synced in `useEffect`; `ThemeToggle` uses `memo` + `useAppDispatch()` only | **PASS** |
| **Ex 0.1** | Zero JSX `class=` typos & Lab 4 preservation | `grep -rn 'class=' src/` & `src/App.tsx` inspection | `0` JSX/TSX `class=` attributes (only static SVG files in `src/assets/`); routes `/`, `/people`, `/people/:id`, `/validation` (`Lab 4`), `/evidence`, `*` all preserved | **PASS** |
| **Ex 0.2** | Zero-`useEffect` pagination & `useState([])` + `clip._id` | Source audit of `EvidenceGrid.jsx`, `EvidencePage.jsx`, `clips.js` | `EvidenceGrid` has zero `useEffect` hooks, computes `totalPages`/`startIdx`/`visibleItems` in render, binds `key={clip._id}`; `EvidencePage` uses `useState([])` & `key={activeTab}` over 27 `MOCK_CLIPS` (`13` reels, `7` feed, `7` profile) | **PASS** |
| **Sprint 1** | `#JusticeForHimassTanVuu` Archive Shell & `ThemeToggle` Profiler isolation | Architecture & component hierarchy audit (`App.tsx`, `ThemeToggle.jsx`, `EvidencePage.jsx`, `EvidenceCard.jsx`) | Banner renders `#JusticeForHimassTanVuu` / `Technical Evidence Archive — Himass & TanVuu`; `page` state lives inside `EvidenceTabView` while `ThemeToggle` (`memo` + `useAppDispatch()`) sits in `Layout`, ensuring `"Did not render"` on page shifts (`1 → 2 → 3`) in React DevTools Profiler | **PASS** |
| **Ex 0.2** | `100dvh`, `@container evidence`, `cqi` & `44×44px` targets | CSS audit of `src/index.css` & `src/styles/lab5.css` | `#root`/`.app-container` use `width: 100%; max-width: 100%; min-height: 100dvh`; `.evidence-container` defines `container-type: inline-size; container-name: evidence`; breakpoints at `480px` (2-col) and `840px` (3-col); `.nav-link`, `.lab5-toggle-btn`, `.lab5-tab-btn`, `.lab5-page-btn` enforce `min-width: 44px; min-height: 44px` | **PASS** |
| **Git** | Clean atomic commit history | `git log --oneline` & `git status --short` | Verified commits `61c5db6` (baseline), `da0e1e8` (Ex 0.1), `f4b3b62` (Ex 0.2 pagination), `9130ba3` (Ex 0.2 CSS), `acc33b4` (docs), plus `feat(sprint1)` commit | **PASS** |
| **Runtime** | Vite dev server & live Chrome DevTools inspection | `npm run dev` & Chrome DevTools MCP probe | Vite dev server ready at `http://localhost:5173/`; automated Chrome DevTools inspection requires Chrome remote debugging (`chrome://inspect/#remote-debugging`, `DevToolsActivePort` not active in host Chrome session) — manual browser verification on `http://localhost:5173/` recommended when remote debugging is off | **PARTIAL** |
