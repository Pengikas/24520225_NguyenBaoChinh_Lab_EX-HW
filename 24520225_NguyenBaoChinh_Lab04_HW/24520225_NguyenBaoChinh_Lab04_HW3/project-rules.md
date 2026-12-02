# Project Governance & Workflow Protocols — Homework 3 (`project-rules.md`)

> **MANDATORY ENGINEERING GOVERNANCE CONTRACT — LAB 04 HOMEWORK 3**
> This document defines the development workflow, atomic Git commit rules, verification gates, accessibility standards, and Git safety protocols for **Homework 3: Production Multi-Route Photo & Evidence Gallery SPA** (`24520225_NguyenBaoChinh_Lab04_HW3`).
>
> Companion Homework 3 Documents:
> - [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md)
> - [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
> - [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)

---

## 1. Strict 4-Stage Contract-First Loop

Every route, URL synchronization hook, native modal dialog, and accessibility rule in Homework 3 follows the **Strict 4-Stage Contract-First Loop**:

```text
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   [1] CONTRACT   │ ──► │  [2] FAIL TEST   │ ──► │  [3] IMPLEMENT   │ ──► │   [4] REFACTOR   │
│  Define URL Sync │     │  Verify missing  │     │  Write minimal   │     │  Polish routes,  │
│  & <dialog> API  │     │  SEO/CLS/a11y    │     │  code to pass    │     │  docs & lint 0   │
└──────────────────┘     └──────────────────┘     └──────────────────┘     └──────────────────┘
```

1. **`[1] Contract` — Define 5-Block Code Contract, Multi-Route Shell & WCAG/CLS Targets**:
   - **5-Block Code Contract (`src/components/PhotoGalleryLayout.jsx`)**:
     1. `// 1. URL query string synchronization` (`const [searchParams, setSearchParams] = useSearchParams();`)
     2. `// 2. Modal state derived directly from URL` (`const selectedPhotoId = searchParams.get('photoId');`)
     3. `// 3. HTML5 <dialog> ref binding` (`const dialogRef = useRef(null);`)
     4. `// 4. Focus trap & open trigger (WCAG 2.2 AA Focus Management)` (`useEffect` calling `dialogRef.current?.showModal()` or `dialogRef.current?.close()`)
     5. `{/* 5. Close handler syncing back to URL */}` (`<dialog ref={dialogRef} onClose={() => setSearchParams({})}>`)
   - **Routing Contract (`src/App.jsx`)**: Declarative React Router (`<BrowserRouter>`, `<Routes>`, `<Route>`, `<NavLink>`, `<Outlet>`) with `/` lazy-loading `PhotoGalleryLayout` inside `<Suspense fallback={<GallerySkeleton />}>`, `/about` guidelines route, and `*` `404` fallback.
   - **Accessibility & Performance Contract**: WCAG 2.2 AA contrast, `:focus-visible` outlines, ARIA labels/pressed states, fixed `600x400` inline SVG assets, and fixed-height loading skeleton (`CLS = 0`).
2. **`[2] Fail Test` — Prevent Scaffold Overwrites & Baseline Violations**:
   - Scaffold Vite cleanly without overwriting `.gitignore` or governance files, ensure `index.html` declares `lang="en"` and `<meta name="description">`, and verify `oxlint` + `vite build` baselines.
3. **`[3] Implement` — Build Dataset, Gallery Contract & Multi-Route Layout**:
   - Implement `src/data/photos.js` (`makeSvg` + `PHOTOS`), `src/components/PhotoGalleryLayout.jsx` (100% verbatim Code Contract), `src/App.jsx`, and `src/index.css`.
4. **`[4] Refactor` — Document Architecture, Audit Failures & Verify Production Bundle**:
   - Finalize governance docs (`project-rules.md`, `PROJECT_STRUCTURE.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`) and verify `npm run lint`, `npm run build`, and Lighthouse preview (`http://localhost:4173`).

---

## 2. Atomic Git Commits

All milestones in Homework 3 are recorded as isolated, atomic Conventional Commits:

```bash
init: scaffold HW3 repo and required governance files
chore: initialize Vite React 19 app with React Router v7
feat(gallery): implement PhotoGalleryLayout with useSearchParams and native dialog
feat(router): add React Router v7 layout, lazy Suspense boundary, and WCAG 2.2 AA styles
docs: finalize project-rules, TASK_DECOMPOSITION, and AI_FAILURE_AUDIT
docs: complete AI_FAILURE_AUDIT, PROJECT_STRUCTURE, TASK_DECOMPOSITION, and project-rules
```

### Commit Discipline Rules
- **One Isolated Scope Per Commit**: Separate repository scaffolding (`08bf102`), Vite + React 19 + React Router bootstrap (`1634eac`), gallery data & Code Contract (`a9e2bbb`), multi-route layout & WCAG 2.2 AA CSS (`aa01714`), and governance documentation (`3cd606b` + full docs expansion).
- **Never Commit Secrets or Build Artifacts**: `.env`, `node_modules/`, and `dist/` remain excluded via `.gitignore`; only `.env.example` is tracked.
- **No History Rewriting**: Never execute `git commit --amend`, `git reset --hard`, or `git rebase` on committed history.
- **No Force Pushing**: Never execute `git push --force`.

---

## 3. Mandatory Verification Gates

All verification gates below must pass in Homework 3:

1. **Static Analysis Gate (`oxlint`)**: `npm run lint` must exit with code `0` (`0 warnings and 0 errors`).
2. **Production Build & Code-Splitting Gate (`vite build`)**: `npm run build` must exit with code `0`, output `dist/`, and emit a separate lazy-loaded JS chunk for `PhotoGalleryLayout`.
3. **Immutable 5-Block Code Contract Gate**: `src/components/PhotoGalleryLayout.jsx` must preserve all 5 Code Contract comments and implementations verbatim.
4. **Zero-`useEffect` Derived State & Native `<dialog>` Gate**:
   - Derive `selectedPhotoId` and `activeCategory` directly from `useSearchParams()` during render (never mirror URL state into redundant `useState` via `useEffect`).
   - Use native HTML5 `<dialog>` via `showModal()` / `close()` and `onClose={() => setSearchParams({})}` — never use third-party modal packages or `<div onClick>` overlays.
   - Never use legacy React Router v5 `<Switch>` or `react-router-dom` v5 patterns.
5. **WCAG 2.2 AA & Zero-CLS Gate**:
   - Every image trigger button exposes `aria-label={`Open lightbox for ${photo.title}`}`; close button exposes `aria-label="Close photo lightbox"`; category filters expose `aria-pressed={activeCategory === category}`.
   - `<GallerySkeleton />` exposes `role="status"`, `aria-busy="true"`, and `aria-live="polite"` with `min-height: 460px`.
   - Maintain `>= 4.5:1` color contrast (`#f8fafc` / `#e2e8f0` on `#0f172a` / `#1e293b`, `#ffffff` on `#2563eb` / `#dc2626`) and `:focus-visible` outlines (`3px solid #38bdf8`).
   - All `<img>` tags specify `width="600"` and `height="400"` alongside CSS `aspect-ratio: 3 / 2` and inline SVG data URIs (`CLS = 0`).
   - `index.html` declares `lang="en"` and `<meta name="description">`.

---

## 4. Git Safety Protocol

Before running any Git operation, inspect repository state:

```bash
git status --short
git branch --show-current
git log --oneline -10
```

Never execute destructive Git commands (`git reset --hard`, `git clean -fd`, `git checkout -- .`) or stage `.env` credential files.
