# Task Decomposition & Contract-First Roadmap — Lab 05 Part 1 (Built on Lab 04 Baseline)

## 1. Mandatory Development Workflow: Strict 4-Stage Contract-First Loop

Every milestone from **Lab 04 (`Ex 1.1 → 1.2 → 1.3`)** through **Lab 05 Part 1 (`Ex 0.1 & Ex 0.2`)** follows the **Strict 4-Stage Contract-First Loop** defined in [`project-rules.md`](./project-rules.md):

```mermaid
flowchart LR
    S1["[1] CONTRACT\nDefine reducers, contexts,\nroutes, props & CSS rules"] --> S2["[2] FAIL TEST\nVerify failing state, lint,\nre-render or layout defect"]
    S2 --> S3["[3] IMPLEMENT\nWrite pure, minimal code\npreserving Lab 4 baseline"]
    S3 --> S4["[4] REFACTOR\nApply fluid CSS, @container\n& keep build/lint green"]
```

### Stage Definitions
- **`[1] CONTRACT`**: Define reducer actions (`TOGGLE_THEME`, `SET_ACTIVE_TAB`), split context APIs (`AppStateContext`, `AppDispatchContext`, `useAppState`, `useAppDispatch`), component contracts (`ThemeToggle`, `EvidenceGrid`, `EvidenceCard`, `EvidencePage`), routes (`/`, `/people`, `/people/:id`, `/validation`, `/evidence`, `*`), and responsive CSS constraints (`100dvh`, `@container evidence`, `cqi` units, `44×44px` targets).
- **`[2] FAIL TEST`**: Confirm the failure or anti-pattern before fixing (monolithic context re-renders dispatch-only children; side-effects inside reducer double-fire under `<StrictMode>`; `class=` JSX warning; secondary `useEffect` slice flashes stale items; `useState()` undefined crashes `.length`/`.slice()`; rigid `800px` wrapper breaks responsive grid).
- **`[3] IMPLEMENT`**: Write minimal, clean React code while preserving 100% of inherited Lab 4 routes, components, and identifiers.
- **`[4] REFACTOR`**: Modularize Lab 5 styles into [`src/styles/lab5.css`](./src/styles/lab5.css) and [`src/index.css`](./src/index.css), verify `npm run build` (`tsc -b && vite build`) and `npm run lint` (`eslint .`), and commit each milestone atomically.

Companion Documents:
- For architecture, directory tree, and route map, see [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md).
- For AI failure mode root-cause analysis and verification results, see [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md).
- For governance, Lab 5 mandates, and Git safety protocols, see [`project-rules.md`](./project-rules.md).

---

## 2. Inherited Lab 04 Baseline Summary (`G0` — `G4`)

All foundational Lab 04 milestones were completed prior to Lab 5 migration and preserved intact in this repository:

| Milestone | Scope | Key Deliverables Preserved in Workspace | Status |
| :---: | :--- | :--- | :---: |
| **G0** | Toolchain & Repository Baseline | `package.json` (`react ^19.3.1`, `react-router ^7.18.6`, `vite ^8.3.6`, `typescript ~6.0.3`, `eslint ^10.14.0`), `tsconfig.app.json` (`allowJs: true`), `eslint.config.js` | `[x]` |
| **G1** | Exercise 1.1: Code Splitting & Accessible `<Suspense>` | [`src/PersonDetail.jsx`](./src/PersonDetail.jsx) (`React.lazy`), [`src/Skeleton.tsx`](./src/Skeleton.tsx) (`aria-busy="true"`, `aria-live="polite"`), [`src/Skeleton.css`](./src/Skeleton.css) | `[x]` |
| **G2** | Exercise 1.2: React Router v7 Layout & Master-Detail | [`src/pages/HomePage.tsx`](./src/pages/HomePage.tsx), [`src/pages/PeoplePage.tsx`](./src/pages/PeoplePage.tsx), [`src/pages/NotFoundPage.tsx`](./src/pages/NotFoundPage.tsx), [`src/data/people.ts`](./src/data/people.ts), `NotFoundState`, semantic `<dl>/<dt>/<dd>` | `[x]` |
| **G3** | Exercise 1.3: 5-Hook Validation & Race Condition Diagnostics | [`src/pages/ValidationPage.tsx`](./src/pages/ValidationPage.tsx), [`src/components/SimpleForm.tsx`](./src/components/SimpleForm.tsx), [`src/components/InputField.tsx`](./src/components/InputField.tsx), [`src/components/ExecutionTrace.tsx`](./src/components/ExecutionTrace.tsx), [`src/components/ArchitecturalFlaws.tsx`](./src/components/ArchitecturalFlaws.tsx), [`docs/exercise-1.3/execution_trace.log`](./docs/exercise-1.3/execution_trace.log) | `[x]` |
| **G4** | Lab 4 Verification & Governance Documentation | Initial Lab 4 `npm run lint`, `npm run build`, headless Chrome checks, and baseline documentation files | `[x]` |

---

## 3. Lab 05 — Part 1 Milestone Breakdown (`G5` — `G8`)

### G5 — Lab 5 Baseline Migration (`chore:`)

- **`[1] CONTRACT`**: Mirror 100% of `Lab04_Exercise1.3` source files into `24520225_NguyenBaoChinh_Lab05_EX1` (excluding `.git`, `node_modules`, `dist`, `.DS_Store`), install dependencies, create `src/context/` and `src/styles/`, and initialize a clean local Git repository.
- **`[2] FAIL TEST`**: Confirm directory is initially empty and uninitialized before migration.
- **`[3] IMPLEMENT`**: Copy codebase via `rsync`, run `npm install`, create `src/context`, `src/styles`, and initialize Git.
- **`[4] REFACTOR`**: Verify `.gitignore` excludes `node_modules`, `dist`, and `.DS_Store` before creating the baseline commit.

| Task ID | Description | Prerequisites | Deliverables | Verification & Git Commit | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **G5.1** | Copy Lab 4 Exercise 1.3 codebase into Lab 5 workspace, run `npm install`, scaffold `src/context/` & `src/styles/`, and record baseline commit. | G0–G4 | Full Lab 4 baseline tree, `node_modules/`, initialized `.git` | `git init && git add . && git commit` → **`61c5db6`** (`chore: migrate Lab 4 Exercise 1.3 codebase as Lab 5 baseline`) | `[x]` |

---

### G6 — Exercise 0.1: Pure `useReducer` & Split Context (`feat(ex0.1):`)

- **`[1] CONTRACT`**:
  - `appReducer(state, action)` in [`src/context/appReducer.js`](./src/context/appReducer.js): pure switch over `'TOGGLE_THEME'` (`dark` ↔ `light`) and `'SET_ACTIVE_TAB'` (`action.payload`), zero mutation, zero DOM/`localStorage` calls.
  - [`src/context/AppProvider.jsx`](./src/context/AppProvider.jsx): split `AppStateContext` and `AppDispatchContext`, initial state `{ theme: 'dark', activeTab: 'reels' }`, `useEffect` syncing `document.documentElement.dataset.theme = state.theme`, and guarded hooks `useAppState()` / `useAppDispatch()`.
  - [`src/components/ThemeToggle.jsx`](./src/components/ThemeToggle.jsx): wrapped in `memo`, reads only `useAppDispatch()`, logs `[Render] ThemeToggle (Dispatch-only)`, uses `className=` (never `class=`).
  - [`src/main.tsx`](./src/main.tsx) & [`src/App.tsx`](./src/App.tsx): wrap `<App />` in `<AppProvider>`, preserve all Lab 4 routes (`Home`, `People`, `Lab 4` `/validation`, `*`), and display `theme` / `activeTab` status pill + `<ThemeToggle />`.
- **`[2] FAIL TEST`**:
  - Monolithic context `{ state, dispatch }` forces dispatch-only buttons to re-render on every tab or theme change; reducer side-effects double-execute under `<StrictMode>`; raw `class=` triggers React DOM warnings.
- **`[3] IMPLEMENT`**:
  - Author `appReducer.js`, `AppProvider.jsx`, `ThemeToggle.jsx`, and integrate `AppProvider` + `useAppState` + `<ThemeToggle />` into `main.tsx` and `App.tsx`.
- **`[4] REFACTOR`**:
  - Verify `tsc -b && vite build` succeeds cleanly with zero `class=` attributes in `src/` JSX/TSX.

| Task ID | Description | Prerequisites | Deliverables | Verification & Git Commit | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **G6.1** | Implement pure `appReducer`, split `AppStateContext` / `AppDispatchContext`, and `useEffect` `dataset.theme` synchronization. | G5.1 | [`src/context/appReducer.js`](./src/context/appReducer.js), [`src/context/AppProvider.jsx`](./src/context/AppProvider.jsx) | Pure transitions verified under `<StrictMode>`; part of **`da0e1e8`** | `[x]` |
| **G6.2** | Create `memo(ThemeToggle)` dispatch-only control and integrate `<AppProvider>`, state pill, and `<ThemeToggle />` while preserving all Lab 4 routes. | G6.1 | [`src/components/ThemeToggle.jsx`](./src/components/ThemeToggle.jsx), [`src/main.tsx`](./src/main.tsx), [`src/App.tsx`](./src/App.tsx) | `npm run build` (`tsc -b && vite build`, 39 modules) passed → **`da0e1e8`** (`feat(ex0.1): implement pure appReducer, split AppStateContext/AppDispatchContext, and dataset.theme sync`) | `[x]` |

---

### G7 — Exercise 0.2: Zero-Effect Pagination & CSS `@container` Queries (`feat(ex0.2):` & `style(ex0.2):`)

- **`[1] CONTRACT`**:
  - [`src/data/clips.js`](./src/data/clips.js): 27 `MOCK_CLIPS` (`13` `reels`, `7` `feed`, `7` `profile`), each with unique `_id`.
  - [`src/components/EvidenceGrid.jsx`](./src/components/EvidenceGrid.jsx): accepts `{ clips, page, pageSize = 6, onPageChange }`; derives `totalPages = Math.ceil(clips.length / pageSize) || 1`, `startIdx = (page - 1) * pageSize`, and `visibleItems = clips.slice(startIdx, startIdx + pageSize)` directly in render (**Zero `useEffect`**); maps `<EvidenceCard key={clip._id} clip={clip} />`.
  - [`src/pages/EvidencePage.jsx`](./src/pages/EvidencePage.jsx): initializes `useState([])`, loads `MOCK_CLIPS` with cancellation cleanup, derives `filteredClips` inline during render, switches `activeTab` via `dispatch({ type: 'SET_ACTIVE_TAB', payload: tab })`, and resets pagination via `<EvidenceTabView key={activeTab} clips={filteredClips} />`.
  - [`src/index.css`](./src/index.css) & [`src/styles/lab5.css`](./src/styles/lab5.css): theme variables for `:root[data-theme='light']` / `:root[data-theme='dark']`, `min-height: 100dvh`, fluid `.app-container` (no rigid `800px` wrapper), `.evidence-container` (`container-type: inline-size; container-name: evidence`), `@container evidence` breakpoints (`480px` → 2 columns, `840px` → 3 columns) with `cqi` units, and `min-width: 44px; min-height: 44px` on `.nav-link`, `.lab5-toggle-btn`, `.lab5-tab-btn`, `.lab5-page-btn`.
- **`[2] FAIL TEST`**:
  - Secondary `useEffect` pagination introduces extra render cycles and stale page slices; `useState()` without `[]` crashes on initial `.length`/`.slice()`; rigid `800px` containers and `< 44px` buttons fail responsive and touch-target requirements.
- **`[3] IMPLEMENT`**:
  - Create `clips.js`, `EvidenceCard.jsx`, `EvidenceGrid.jsx`, `EvidencePage.jsx`, and mount `/evidence` (`Lab 5: Evidence`) in `App.tsx`.
- **`[4] REFACTOR`**:
  - Update `index.css`, add `src/styles/lab5.css`, import `lab5.css` in `main.tsx`, keep Lab 4 `src/App.css` intact, and pass `npm run build` + `npm run lint`.

| Task ID | Description | Prerequisites | Deliverables | Verification & Git Commit | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **G7.1** | Add `MOCK_CLIPS`, `EvidenceCard`, Zero-`useEffect` `EvidenceGrid`, `EvidencePage` (`useState([])`, `key={activeTab}`), and `/evidence` route. | G6.2 | [`src/data/clips.js`](./src/data/clips.js), [`src/components/EvidenceCard.jsx`](./src/components/EvidenceCard.jsx), [`src/components/EvidenceGrid.jsx`](./src/components/EvidenceGrid.jsx), [`src/pages/EvidencePage.jsx`](./src/pages/EvidencePage.jsx), [`src/App.tsx`](./src/App.tsx) | `npm run build` (43 modules) passed → **`f4b3b62`** (`feat(ex0.2): add zero-useEffect pagination in EvidenceGrid with useState([]) and clip._id keys`) | `[x]` |
| **G7.2** | Implement `:root[data-theme]` tokens, `100dvh` fluid root containers, CSS `@container evidence` (`480px`/`840px`) + `cqi` units, and `44×44px` touch targets. | G7.1 | [`src/index.css`](./src/index.css), [`src/styles/lab5.css`](./src/styles/lab5.css), [`src/main.tsx`](./src/main.tsx) | `npm run build` (44 modules) & `npm run lint` (`eslint .`) passed → **`9130ba3`** (`style(ex0.2): replace rigid containers with 100dvh, CSS @container units, and 44x44px touch targets`) | `[x]` |

---

### G8 — Final Verification & Documentation Governance (`docs(lab5):`)

- **`[1] CONTRACT`**: Update navigation label polish in `src/App.tsx` (`<h1>Lab 5</h1>`, `Lab 4` nav label for `/validation`), verify all Lab 4 routes remain functional, synchronize the 4 governance/architecture markdown files using relative links only, and record the final `docs(lab5)` commit.
- **`[2] FAIL TEST`**: Legacy Lab 4 documentation files still reference `24520225_NguyenBaoChinh_Lab04_Exercise1.3` `file://` URLs and omit Exercise 0.1 & Exercise 0.2.
- **`[3] IMPLEMENT`**: Rewrite `PROJECT_STRUCTURE.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, and `project-rules.md` to match the verified Lab 5 codebase and commit history.
- **`[4] REFACTOR`**: Run `grep` check for stale `Lab04_Exercise1.3` / `file://` links, re-verify `npm run build` and `npm run lint`, and commit the 4 docs cleanly.

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **G8.1** | Refine Lab 5 header/nav labels (`Lab 5`, `Lab 4`) and verify build/lint gates + Lab 4 route preservation. | G7.2 | [`src/App.tsx`](./src/App.tsx) | `npm run build` & `npm run lint` pass with exit code `0`; `/`, `/people`, `/people/:id`, `/validation`, `/evidence` intact. | `[x]` |
| **G8.2** | Synchronize `PROJECT_STRUCTURE.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, and `project-rules.md` with relative links and verified `git log` hashes. | G8.1 | [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md), [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md), [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md), [`project-rules.md`](./project-rules.md) | Zero stale Lab 4 links or `file://` URLs; `npm run build` green; atomic commit **`acc33b4`** (`docs(lab5): ...`). | `[x]` |

---

### G9 — Sprint 1: `#JusticeForHimassTanVuu` Evidence Dashboard Shell (`feat(sprint1):`)

- **`[1] CONTRACT`**:
  - Upgrade [`src/data/clips.js`](./src/data/clips.js) with 27 PUBG technical evidence clips (`reels`: 13, `feed`: 7, `profile`: 7) for Vietnamese pro players **Himass** & **TanVuu** following **KRAFTON**'s ruling, keeping `_id`, `tab`, `title`, `duration`, `author`, `summary` and adding `player` + `match`.
  - Upgrade [`src/pages/EvidencePage.jsx`](./src/pages/EvidencePage.jsx), [`src/components/EvidenceCard.jsx`](./src/components/EvidenceCard.jsx), and [`src/styles/lab5.css`](./src/styles/lab5.css) with the `#JusticeForHimassTanVuu` hashtag badge, `Technical Evidence Archive — Himass & TanVuu` banner, high-contrast dark/light `44×44px` controls, and verified `ThemeToggle` render isolation (`"Did not render"` on page shifts `1 → 2 → 3` in React DevTools Profiler).
- **`[2] FAIL TEST`**:
  - Placeholder mock text lacks `#JusticeForHimassTanVuu` archive metadata and player/match badges; pagination state placed in `AppProvider` instead of `EvidenceTabView` would risk unnecessary `Layout` renders.
- **`[3] IMPLEMENT`**:
  - Populate domain clips in `clips.js`, render archive banner + metadata chips in `EvidencePage.jsx`, render `player`/`match` badges in `EvidenceCard.jsx`, and keep `page` state scoped inside `EvidenceTabView` outside `ThemeToggle`.
- **`[4] REFACTOR`**:
  - Add light/dark contrast rules in `lab5.css`, keep all Lab 4 + Ex 0.1/0.2 identifiers unchanged, pass `npm run build` + `npm run lint`, and record the `feat(sprint1):` commit.

| Task ID | Description | Prerequisites | Deliverables | Verification Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **G9.1** | Upgrade `MOCK_CLIPS`, `EvidencePage` banner (`#JusticeForHimassTanVuu`), `EvidenceCard` badges, and `lab5.css` contrast while preserving Zero-`useEffect` pagination and `ThemeToggle` Profiler isolation. | G8.2 | [`src/data/clips.js`](./src/data/clips.js), [`src/pages/EvidencePage.jsx`](./src/pages/EvidencePage.jsx), [`src/components/EvidenceCard.jsx`](./src/components/EvidenceCard.jsx), [`src/styles/lab5.css`](./src/styles/lab5.css), updated docs | `npm run build` & `npm run lint` exit `0`; `ThemeToggle` remains dispatch-only `memo` outside `EvidenceTabView` (never renders on page shift `1 → 2 → 3`). | `[x]` |
