# Project Structure & Architecture — Lab 05 Part 1 (Exercises 0.1 & 0.2, Built on Lab 04 Baseline)

## 1. Project Overview

This repository (`24520225_NguyenBaoChinh_Lab05_EX1`) implements **Lab 05 — Part 1 (Exercises 0.1 & 0.2) & Sprint 1: `#JusticeForHimassTanVuu` Evidence Dashboard Shell** for Web Application Development (MSIS207 / S3T Lab 5 at UIT), built cumulatively on top of the **Lab 04** codebase (`Exercise 1.1 → Exercise 1.2 → Exercise 1.3`) inside a single React 19 + TypeScript 6 + Vite 8 + React Router v7 SPA:

**Inheritance Chain:** `Lab 4 (Ex 1.1 → Ex 1.2 → Ex 1.3)` → `Lab 5 Part 1 (Ex 0.1 & Ex 0.2)` → `Sprint 1 (#JusticeForHimassTanVuu Evidence Dashboard Shell)`

1. **Inherited Lab 04 Baseline (`Ex 1.1`, `Ex 1.2`, `Ex 1.3`)**:
   - **Exercise 1.1**: Asynchronous `React.lazy()` code splitting for `PersonDetail` with an accessible WAI-ARIA `<Suspense fallback={<Skeleton aria-busy="true" aria-live="polite" />}>`.
   - **Exercise 1.2**: Declarative React Router v7 layout (`<Outlet />`, active `<NavLink>`), master-detail directory (`/people` and `/people/:id`), safe `useParams()` + `people.find()`, non-crashing 404 fallback (`NotFoundState`), semantic `<dl>/<dt>/<dd>`, and responsive CSS Grid.
   - **Exercise 1.3**: Legacy validation anti-pattern diagnostic dashboard at `/validation` (`Lab 4` nav link), demonstrating 5 chained `useEffect` hooks across `InputField` and `SimpleForm`, measured render/effect telemetry (`ExecutionTrace` + `docs/exercise-1.3/execution_trace.log`), Race Condition Mode A vs. Mode B, and an isolated Infinite Loop Risk fixture.
2. **Exercise 0.1 — Pure `useReducer` & Split Context**:
   - Replaces monolithic Context updates with a pure [`appReducer`](./src/context/appReducer.js) and split [`AppStateContext` / `AppDispatchContext`](./src/context/AppProvider.jsx).
   - Moves DOM `document.documentElement.dataset.theme` synchronization into `useEffect`, fixes theme toggle inversion (`dark` ↔ `light`), and isolates [`ThemeToggle`](./src/components/ThemeToggle.jsx) via `memo` + `useAppDispatch()` so state updates never trigger unnecessary re-renders.
3. **Exercise 0.2 — Zero-Effect Pagination & CSS `@container` Queries + Sprint 1 (`#JusticeForHimassTanVuu`)**:
   - Applies the **Zero-`useEffect` Law** in [`EvidenceGrid`](./src/components/EvidenceGrid.jsx) and [`EvidencePage`](./src/pages/EvidencePage.jsx): derives `filteredClips`, `totalPages`, `startIdx`, and `visibleItems` inline during render, initializes `useState([])` safely, resets pagination to page 1 on tab switches via `key={activeTab}`, and binds stable `key={clip._id}` keys.
   - Implements the **Sprint 1: `#JusticeForHimassTanVuu` Evidence Dashboard Shell** (`Technical Evidence Archive — Himass & TanVuu`) over 27 PUBG technical evidence clips (`player`, `match`, `summary`) in [`src/data/clips.js`](./src/data/clips.js), with [`ThemeToggle`](./src/components/ThemeToggle.jsx) mounted in `Layout` outside `EvidenceTabView` so React DevTools Profiler records **"Did not render"** on pagination shifts (`1 → 2 → 3`).
   - Replaces rigid `800px` layout wrappers with `min-height: 100dvh`, fluid container sizing, CSS `@container evidence` queries + `cqi` units, and `44×44px` minimum interactive touch targets in [`src/index.css`](./src/index.css) and [`src/styles/lab5.css`](./src/styles/lab5.css).

Companion Documents:
- For architectural flaw root-cause analysis and verification results, see [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md).
- For the 4-Stage Contract-First milestone roadmap (`G0`–`G8`), see [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md).
- For mandatory engineering governance and Git safety rules, see [`project-rules.md`](./project-rules.md).

---

## 2. Technology Stack

| Layer | Package / Tool | Version (`package.json`) | Purpose |
| :--- | :--- | :--- | :--- |
| **UI Runtime** | `react`, `react-dom` | `^19.3.1` | Concurrent React 19 rendering, `<StrictMode>`, `useReducer`, `createContext`, `useContext`, `memo`, `useState`, `useEffect`, `Suspense` |
| **Routing Engine** | `react-router` | `^7.18.6` | Declarative SPA routing (`BrowserRouter`, `Routes`, `Route`, `NavLink`, `Outlet`, `Link`, `useParams`) |
| **Language & Type Checker** | `typescript` | `~6.0.3` | Static type checking (`tsc -b`) and `.tsx`/`.jsx` interoperability (`allowJs: true`) |
| **Build Tool & Dev Server** | `vite`, `@vitejs/plugin-react` | `^8.3.6`, `^6.1.2` | ES module bundling, async chunk splitting for `React.lazy`, HMR dev server |
| **Static Analysis / Linter** | `eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `typescript-eslint`, `globals` | `^10.14.0`, `^10.0.1`, `^7.1.1`, `^0.5.7`, `^8.72.1`, `^17.13.0` | Flat-config ESLint (`eslint.config.js`), React Hooks rules (`react-hooks/refs`, `react-hooks/set-state-in-effect`), Vite HMR refresh rules |

---

## 3. Directory Tree

The tree below reflects the exact verified structure of `24520225_NguyenBaoChinh_Lab05_EX1/`:

```text
24520225_NguyenBaoChinh_Lab05_EX1/
├── AI_FAILURE_AUDIT.md                  # AI failure modes & verification matrix (Lab 4 + Lab 5 Ex 0.1–0.2)
├── PROJECT_STRUCTURE.md                 # Architecture, directory tree, data flow, and route map
├── README.md                            # Starter documentation
├── TASK_DECOMPOSITION.md                # 4-Stage Contract-First milestone roadmap (G0–G8)
├── project-rules.md                     # Mandatory development governance, Lab 5 mandates & Git safety
├── docs/
│   └── exercise-1.3/
│       └── execution_trace.log          # Canonical 5-hook execution trace log (inherited from Lab 4)
├── execution_trace.log                  # Root-level copy of the 5-hook execution trace log
├── eslint.config.js                     # ESLint v10 flat configuration with react-hooks & typescript-eslint
├── index.html                           # HTML5 entry document mounting #root and loading /src/main.tsx
├── package-lock.json                    # Deterministic npm dependency lockfile
├── package.json                         # Project manifest, scripts (dev, build, lint, preview), and dependencies
├── tsconfig.json                        # Root TypeScript solution config referencing app & node configs
├── tsconfig.app.json                    # App TypeScript config (ES2023, bundler, allowJs: true)
├── tsconfig.node.json                   # Node/Vite config TypeScript settings
├── vite.config.ts                       # Vite bundler configuration with @vitejs/plugin-react
├── public/
│   ├── favicon.svg                      # Application favicon
│   └── icons.svg                        # Shared SVG icon sprite
└── src/
    ├── main.tsx                         # App entry point: StrictMode + AppProvider + index.css + lab5.css
    ├── main.jsx                         # Interoperable JSX entry file inherited from Lab 4
    ├── index.css                        # Theme CSS custom properties (:root[data-theme='light'|'dark']) & 100dvh baseline
    ├── App.tsx                          # Root router integrating Home, People, Lab 4 (/validation), Lab 5: Evidence (/evidence)
    ├── App.jsx                          # Interoperable JSX router file inherited from Lab 4
    ├── App.css                          # Inherited Lab 4 layout, navigation, master-detail & Ex 1.3 dashboard styles
    ├── PersonDetail.tsx                 # TypeScript PersonDetail wrapper & NotFoundState (inherited from Lab 4)
    ├── PersonDetail.jsx                 # Lazy-loaded PersonDetail component (useParams, people.find, <dl>)
    ├── PersonDetail.css                 # Styles for PersonDetail <dl>/<dt>/<dd> & 404 NotFoundState card
    ├── Skeleton.tsx                     # Accessible WAI-ARIA loading skeleton component (TypeScript)
    ├── Skeleton.jsx                     # Accessible WAI-ARIA loading skeleton component (JSX)
    ├── Skeleton.css                     # Shimmer animation & skeleton layout styles
    ├── execution_trace.log              # Source-level copy of the 5-hook execution trace log
    ├── assets/
    │   ├── hero.png                     # Template hero illustration asset
    │   ├── react.svg                    # React logo asset
    │   └── vite.svg                     # Vite logo asset
    ├── context/
    │   ├── appReducer.js                # Pure appReducer(state, action) handling TOGGLE_THEME & SET_ACTIVE_TAB
    │   └── AppProvider.jsx              # Split AppStateContext/AppDispatchContext, hooks & dataset.theme sync
    ├── components/
    │   ├── ThemeToggle.jsx              # Memoized dispatch-only theme toggle button (Ex 0.1)
    │   ├── EvidenceCard.jsx             # Presentational evidence clip card (Ex 0.2)
    │   ├── EvidenceGrid.jsx             # Zero-useEffect derived pagination & @container grid (Ex 0.2)
    │   ├── ArchitecturalFlaws.tsx       # Left panel: 3 Critical Architectural Flaws (Lab 4 Ex 1.3)
    │   ├── ArchitecturalFlaws.jsx       # JSX counterpart (Lab 4 Ex 1.3)
    │   ├── ExecutionTrace.tsx           # Right panel: execution_trace.log terminal & counters (Lab 4 Ex 1.3)
    │   ├── ExecutionTrace.jsx           # JSX counterpart (Lab 4 Ex 1.3)
    │   ├── InputField.tsx               # Child input with useEffect #1 & #5 (Lab 4 Ex 1.3)
    │   ├── InputField.jsx               # JSX counterpart (Lab 4 Ex 1.3)
    │   ├── SimpleForm.tsx               # Parent form with useEffect #2, #3, #4 & Race Condition demos (Lab 4 Ex 1.3)
    │   └── SimpleForm.jsx               # JSX counterpart (Lab 4 Ex 1.3)
    ├── data/
    │   ├── clips.js                     # MOCK_CLIPS dataset (27 clips across reels, feed, profile) (Ex 0.2)
    │   ├── people.ts                    # Typed Person interface & 4-record directory dataset (Lab 4)
    │   └── people.js                    # Interoperable JS directory dataset (Lab 4)
    ├── layouts/
    │   ├── MainLayout.tsx               # Shared layout module inherited from Lab 4
    │   └── MainLayout.jsx               # Interoperable JSX layout module inherited from Lab 4
    ├── pages/
    │   ├── EvidencePage.jsx             # Lab 5 Evidence route (/evidence) combining Split Context & EvidenceGrid
    │   ├── HomePage.tsx                 # Landing route (/) (Lab 4)
    │   ├── HomePage.jsx                 # JSX counterpart (Lab 4)
    │   ├── PeoplePage.tsx               # Master-detail route (/people) (Lab 4)
    │   ├── PeoplePage.jsx               # JSX counterpart (Lab 4)
    │   ├── ValidationPage.tsx           # Lab 4 Ex 1.3 diagnostic route (/validation)
    │   ├── ValidationPage.jsx           # JSX counterpart (Lab 4)
    │   ├── NotFoundPage.tsx             # Global wildcard 404 route (*) (Lab 4)
    │   └── NotFoundPage.jsx             # JSX counterpart (Lab 4)
    └── styles/
        └── lab5.css                     # Lab 5 fluid 100dvh layout, @container evidence queries, cqi units & 44x44px touch targets
```

---

## 4. Inherited Lab 04 Architecture Summary (Ex 1.1 – 1.3)

All Lab 04 routes, components, variables, and behaviors remain intact inside [`src/App.tsx`](./src/App.tsx):

- **Exercise 1.1 (`React.lazy` & `<Suspense>`)**: [`PersonDetail`](./src/PersonDetail.jsx) is dynamically imported via `React.lazy(() => import('./PersonDetail.jsx'))` and wrapped in `<Suspense fallback={<Skeleton aria-busy="true" aria-live="polite" />}>`, emitting separate production chunks (`PersonDetail-*.js` and `PersonDetail-*.css`).
- **Exercise 1.2 (Nested Routing & Master-Detail)**: [`PeoplePage`](./src/pages/PeoplePage.tsx) renders a 2-column `.people-layout` grid (`minmax(280px, 1fr) 2fr`) pairing the `people` directory list with a nested `<Outlet />`. Navigating to `/people/:id` looks up `people.find((p) => p.id === id)` and renders a semantic `<dl className="person-details">` or `<NotFoundState id={id} />` (`role="alert"`) on unknown IDs.
- **Exercise 1.3 (Legacy Validation Anti-Patterns)**: [`ValidationPage`](./src/pages/ValidationPage.tsx) (navigated via the `Lab 4` tab at `/validation`) preserves the 5 chained `useEffect` hooks across [`InputField`](./src/components/InputField.tsx) and [`SimpleForm`](./src/components/SimpleForm.tsx), live [`ExecutionTrace`](./src/components/ExecutionTrace.tsx) telemetry, Async Race Condition simulator (Mode A vs. Mode B), and isolated Infinite Loop Risk code fixture.

---

## 5. Lab 05 Part 1 Architecture & Data Flow

### 5.1. Exercise 0.1 — Pure `useReducer` & Split Context

Exercise 0.1 isolates global state reads from action dispatches so live updates to `theme` or `activeTab` never cause dispatch-only consumers to re-render:

1. **Pure Reducer ([`src/context/appReducer.js`](./src/context/appReducer.js))**:
   - Handles `'TOGGLE_THEME'` (`theme: state.theme === 'dark' ? 'light' : 'dark'`) and `'SET_ACTIVE_TAB'` (`activeTab: action.payload`) without mutating `state` and without touching `document` or `localStorage`.
   - Remains deterministic under React 19 `<StrictMode>` double-invocation.
2. **Split Context Providers ([`src/context/AppProvider.jsx`](./src/context/AppProvider.jsx))**:
   - Exports `AppStateContext` and `AppDispatchContext` separately, initialized with `{ theme: 'dark', activeTab: 'reels' }`.
   - Synchronizes `document.documentElement.dataset.theme = state.theme` inside `useEffect(..., [state.theme])`.
   - Exposes `useAppState()` and `useAppDispatch()` with explicit provider boundary guards (`throw new Error(...)` when `null`).
3. **Dispatch-Only Memoized Consumer ([`src/components/ThemeToggle.jsx`](./src/components/ThemeToggle.jsx))**:
   - Wrapped in `memo(function ThemeToggle() { ... })` and subscribes exclusively to `useAppDispatch()`.
   - Because `useReducer`'s `dispatch` identity is stable across renders, switching tabs or toggling theme only re-renders `Layout`, `EvidencePage`, and `EvidenceGrid` — `[Render] ThemeToggle (Dispatch-only)` does not fire again after initial mount.

```mermaid
flowchart TD
    Root["main.tsx (&lt;StrictMode&gt; + &lt;AppProvider&gt;)"] --> Reducer["appReducer(state, action)\n[Pure: TOGGLE_THEME | SET_ACTIVE_TAB]"]
    Reducer -->|"state = { theme, activeTab }"| StateCtx["AppStateContext.Provider\n(value={state})"]
    Reducer -->|"stable dispatch ref"| DispatchCtx["AppDispatchContext.Provider\n(value={dispatch})"]
    Reducer -.->|"useEffect([state.theme])"| DOM["document.documentElement.dataset.theme"]

    StateCtx -->|"useAppState()"| Layout["Layout (src/App.tsx)\nheader pill & footer theme"]
    StateCtx -->|"useAppState()"| EvPage["EvidencePage.jsx\nactiveTab filter & header"]

    DispatchCtx -->|"useAppDispatch() + memo"| Toggle["ThemeToggle.jsx\n(No re-render on state change)"]
    DispatchCtx -->|"useAppDispatch()"| EvPage
```

### 5.2. Exercise 0.2 & Sprint 1 (`#JusticeForHimassTanVuu`) — Zero-Effect Pagination & CSS `@container` Queries

Exercise 0.2 and Sprint 1 eliminate secondary `useEffect` state synchronization for pagination, replace rigid viewport-bound wrappers with container-driven fluid CSS, and present the **`#JusticeForHimassTanVuu` Technical Evidence Archive — Himass & TanVuu**:

1. **Dataset ([`src/data/clips.js`](./src/data/clips.js))**:
   - Provides 27 PUBG technical evidence records (`MOCK_CLIPS`) for Himass & TanVuu following KRAFTON's ruling across three tabs: `reels` (`clip-01`–`clip-13`, 13 items → 3 pages of `6 + 6 + 1`), `feed` (`clip-14`–`clip-20`, 7 items → 2 pages of `6 + 1`), and `profile` (`clip-21`–`clip-27`, 7 items → 2 pages of `6 + 1`), enriched with `player` and `match` display metadata.
2. **Sprint 1 Archive Shell & Profiler Render Isolation ([`src/pages/EvidencePage.jsx`](./src/pages/EvidencePage.jsx) & [`src/components/EvidenceCard.jsx`](./src/components/EvidenceCard.jsx))**:
   - Displays the `#JusticeForHimassTanVuu` hashtag badge, `Technical Evidence Archive — Himass & TanVuu` banner, active category/clip count/theme strip, and `player` + `match` badges on `EvidenceCard`.
   - Because `page` state lives inside `EvidenceTabView` while `<ThemeToggle />` lives in `Layout` (`src/App.tsx`) and subscribes only to `useAppDispatch()` with `memo`, changing pages `1 → 2 → 3` triggers **zero renders** on `ThemeToggle` (**"Did not render"** in React DevTools Profiler).
3. **Zero-`useEffect` Pagination ([`src/pages/EvidencePage.jsx`](./src/pages/EvidencePage.jsx) & [`src/components/EvidenceGrid.jsx`](./src/components/EvidenceGrid.jsx))**:
   - `EvidencePage` initializes `const [clips, setClips] = useState([]);` (preventing undefined array crashes before async load completes) and derives `filteredClips = clips.filter(clip => clip.tab === activeTab)` during render.
   - Tab change page reset uses React reconciliation via `<EvidenceTabView key={activeTab} clips={filteredClips} />` instead of a `useEffect` calling `setPage(1)`.
   - `EvidenceGrid` calculates `totalPages = Math.ceil(clips.length / pageSize) || 1`, `startIdx = (page - 1) * pageSize`, and `visibleItems = clips.slice(startIdx, startIdx + pageSize)` directly in the render pass, mapping each item to `<EvidenceCard key={clip._id} clip={clip} />`.
3. **Fluid `100dvh` Layout, `@container` Units & `44×44px` Touch Targets ([`src/index.css`](./src/index.css) & [`src/styles/lab5.css`](./src/styles/lab5.css))**:
   - `.app-container` and `#root` remove fixed `800px` constraints and use `width: 100%; max-width: 100%; min-height: 100dvh;` with fluid `padding: clamp(1rem, 2.5vw, 2.5rem)`.
   - `.evidence-container` declares `container-type: inline-size; container-name: evidence;`, scaling gaps, card padding, and card titles with `cqi` units (`clamp(..., ...cqi, ...)`).
   - `.grid-layout` adapts purely to its container width: `1fr` (`< 480px`) → `repeat(2, minmax(0, 1fr))` (`@container evidence (min-width: 480px)`) → `repeat(3, minmax(0, 1fr))` (`@container evidence (min-width: 840px)`).
   - `.nav-link`, `.lab5-toggle-btn`, `.lab5-tab-btn`, and `.lab5-page-btn` enforce `min-width: 44px; min-height: 44px;` for accessible mobile and desktop hit targets.

```mermaid
sequenceDiagram
    participant User
    participant EP as EvidencePage (activeTab, clips=[])
    participant ETV as EvidenceTabView (key={activeTab}, page=1)
    participant EG as EvidenceGrid (Zero useEffect)
    participant EC as EvidenceCard (key={clip._id})

    User->>EP: Clicks "FEED" tab
    EP->>EP: dispatch({ type: 'SET_ACTIVE_TAB', payload: 'feed' })
    EP->>EP: Derive filteredClips = clips.filter(c => c.tab === 'feed')
    EP->>ETV: Remount via key="feed" (resets page state to 1 cleanly)
    ETV->>EG: Pass clips={filteredClips}, page={1}, pageSize={6}
    EG->>EG: Derive totalPages, startIdx, visibleItems inline in render
    EG->>EC: Render 6 cards with stable key={clip._id}
```

---

## 6. Complete Route Map

All routes are configured in [`src/App.tsx`](./src/App.tsx) inside `<BrowserRouter>` and `<Layout />`:

| Route Path | NavLink Label | Component Rendered | Key Features / Notes |
| :--- | :--- | :--- | :--- |
| `/` (`index`) | `Home` (`end`) | [`HomePage`](./src/pages/HomePage.tsx) | Lab 4 landing route; `end` prevents active highlight on child routes |
| `/people` | `People` | [`PeoplePage`](./src/pages/PeoplePage.tsx) | Lab 4 master-detail directory (`Select a person to view details.` on index) |
| `/people/:id` | *(Directory links)* | `React.lazy` [`PersonDetail`](./src/PersonDetail.jsx) | Wrapped in `<Suspense fallback={<Skeleton aria-busy="true" aria-live="polite" />}>`; renders `<dl>` or 404 `NotFoundState` |
| `/validation` | `Lab 4` | [`ValidationPage`](./src/pages/ValidationPage.tsx) | Lab 4 Exercise 1.3 diagnostic dashboard (5-hook cascade, Race Mode A/B, Infinite Loop fixture) |
| `/evidence` | `Lab 5: Evidence` | [`EvidencePage`](./src/pages/EvidencePage.jsx) | Lab 5 Ex 0.1 & 0.2 workspace: Split Context tab controls, Zero-Effect pagination (`EvidenceGrid`), `@container` grid |
| `*` | *(Fallback)* | [`NotFoundPage`](./src/pages/NotFoundPage.tsx) | Global wildcard 404 route with link back to `/` |

---

## 7. Component Responsibilities

| Component / Module | File Path | Primary Responsibilities | State / Hooks / CSS Scope |
| :--- | :--- | :--- | :--- |
| `appReducer` | [`src/context/appReducer.js`](./src/context/appReducer.js) | Pure reducer transitioning `theme` (`dark` ↔ `light`) and `activeTab`. | Pure JS function |
| `AppProvider`, `useAppState`, `useAppDispatch` | [`src/context/AppProvider.jsx`](./src/context/AppProvider.jsx) | Provides split state/dispatch contexts and syncs `dataset.theme` on `<html>`. | `useReducer`, `createContext`, `useContext`, `useEffect` |
| `ThemeToggle` | [`src/components/ThemeToggle.jsx`](./src/components/ThemeToggle.jsx) | Dispatches `TOGGLE_THEME` without subscribing to `AppStateContext`. | `memo`, `useAppDispatch` |
| `EvidencePage` | [`src/pages/EvidencePage.jsx`](./src/pages/EvidencePage.jsx) | Loads `MOCK_CLIPS`, filters by `activeTab` inline, switches tabs, resets page via `key={activeTab}`. | `useState([])`, `useEffect` (initial load), `useAppState`, `useAppDispatch` |
| `EvidenceGrid` | [`src/components/EvidenceGrid.jsx`](./src/components/EvidenceGrid.jsx) | Pure render-pass pagination (`totalPages`, `startIdx`, `visibleItems`) and pagination controls. | Stateless derived rendering (`@container evidence`) |
| `EvidenceCard` | [`src/components/EvidenceCard.jsx`](./src/components/EvidenceCard.jsx) | Displays `_id`, `duration`, `title`, `summary`, `author`, and `tab` badge. | Stateless (`cqi` typography/padding) |
| `App` / `Layout` | [`src/App.tsx`](./src/App.tsx) | Configures `<BrowserRouter>`, header pill (`theme`, `activeTab`), `ThemeToggle`, nav bar, `<Outlet />`, and footer. | `React.lazy`, `<Suspense>`, `useAppState` |
| `PersonDetail` / `Skeleton` | [`src/PersonDetail.jsx`](./src/PersonDetail.jsx), [`src/Skeleton.tsx`](./src/Skeleton.tsx) | Lazy-loaded profile detail / 404 fallback and WAI-ARIA loading skeleton (Lab 4). | `useParams()` |
| `PeoplePage` / `HomePage` / `NotFoundPage` | [`src/pages/PeoplePage.tsx`](./src/pages/PeoplePage.tsx), [`src/pages/HomePage.tsx`](./src/pages/HomePage.tsx), [`src/pages/NotFoundPage.tsx`](./src/pages/NotFoundPage.tsx) | Master-detail directory, home view, and global 404 page (Lab 4). | Stateless / `<Outlet />` |
| `ValidationPage` / `SimpleForm` / `InputField` / `ExecutionTrace` / `ArchitecturalFlaws` | [`src/pages/ValidationPage.tsx`](./src/pages/ValidationPage.tsx), [`src/components/SimpleForm.tsx`](./src/components/SimpleForm.tsx) | Legacy 5-hook `useEffect` cascade & Race Condition Mode A/B diagnostics (Lab 4). | `useState`, `useRef`, `useCallback`, `useEffect` |
