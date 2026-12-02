# Project Structure & Architecture — Homework 3: Photo & Evidence Gallery SPA

## 1. Project Overview

This repository (`24520225_NguyenBaoChinh_Lab04_HW3`) implements **Homework 3: Production Multi-Route Photo & Evidence Gallery SPA** for Lab 04 of Web Application Development (MSIS207 / UIT).

The application delivers an accessible, zero-CLS single-page evidence gallery featuring:
1. **Multi-Route Navigation Shell**: Declarative `<BrowserRouter>`, `<Routes>`, `<Route>`, `<NavLink>`, and `<Outlet>` routing `/` (Gallery index), `/about` (Evidence Handling Guidelines), and `*` (`404: Page Not Found`).
2. **Route-Level Code Splitting (`React.lazy` + `<Suspense>`)**: Defers loading `PhotoGalleryLayout` behind a fixed-height accessible `<GallerySkeleton />` (`role="status"`, `aria-busy="true"`, `aria-live="polite"`, `min-height: 460px`).
3. **URL Query Synchronization (`useSearchParams`)**: Deep-links both category filters (`?category=evidence|venue`) and lightbox modal selection (`?photoId=1..4`) directly in the browser URL without redundant `useState`.
4. **Native HTML5 `<dialog>` Lightbox**: Uses `dialogRef.current.showModal()` / `.close()` and `onClose={() => setSearchParams({})}` for browser-native top-layer rendering, `Esc`-key dismissal, and WCAG 2.2 AA focus trapping.
5. **Inline SVG Dataset (`CLS = 0`)**: Self-contained `600x400` SVG data URIs eliminate external image network latency and layout shift.

Companion Homework 3 Governance Documents:
- [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)
- [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
- [`project-rules.md`](./project-rules.md)

---

## 2. Technology Stack

Inspected directly from [`package.json`](./package.json):

| Category | Package | Version | Architectural Role |
| :--- | :--- | :--- | :--- |
| **UI Library** | `react`, `react-dom` | `^19.3.1` | React 19 `createRoot`, `StrictMode`, `lazy`, `Suspense`, `useEffect`, `useRef` |
| **Client Router** | `react-router` | `^8.5.3` | v7-compatible declarative `<BrowserRouter>`, `<Routes>`, `<Route>`, `<NavLink>`, `<Outlet>`, `useSearchParams` |
| **Bundler & Dev Server** | `vite`, `@vitejs/plugin-react` | `^8.4.0`, `^6.3.0` | Fast ESM dev/preview server (`http://localhost:4173`) and chunked production build (`dist/`) |
| **Static Linter** | `oxlint` | `^1.94.0` | Static analysis across JSX/JS files (`npm run lint`) |
| **Type Definitions** | `@types/react`, `@types/react-dom` | `^19.3.0` | Editor/IDE React 19 type support |

---

## 3. Actual Directory Tree (`24520225_NguyenBaoChinh_Lab04_HW3`)

```text
24520225_NguyenBaoChinh_Lab04_HW3/
├── .env.example                         # Environment template (VITE_APP_TITLE=Photo & Evidence Gallery SPA)
├── .gitignore                           # Excludes node_modules/, .env, dist/
├── AI_FAILURE_AUDIT.md                  # AI failure audit & verification matrix
├── PROJECT_STRUCTURE.md                 # Architecture, directory tree, routing & dataset reference
├── TASK_DECOMPOSITION.md                # Contract-First milestone & commit breakdown
├── project-rules.md                     # Engineering governance, Code Contract & WCAG/CLS gates
├── index.html                           # SEO-ready document shell (lang="en", meta description, title)
├── package.json                         # Dependencies & npm scripts (dev, build, lint, preview)
├── package-lock.json                    # Locked npm dependency tree
├── vite.config.js                       # Vite + @vitejs/plugin-react configuration
└── src/
    ├── main.jsx                         # React 19 createRoot entrypoint mounting <App /> in <StrictMode>
    ├── App.jsx                          # BrowserRouter, RootLayout, React.lazy + Suspense, /about & * 404
    ├── index.css                        # WCAG 2.2 AA contrast palette, focus-visible rings, CLS=0 & dialog styles
    ├── data/
    │   └── photos.js                    # makeSvg() inline SVG generator & PHOTOS evidence/venue dataset
    └── components/
        └── PhotoGalleryLayout.jsx       # Gallery grid, category filters, URL sync & native <dialog> lightbox
```

---

## 4. SPA Routing, URL Sync & `<dialog>` Architecture

```mermaid
sequenceDiagram
    participant User as User / Browser
    participant App as App.jsx (BrowserRouter + Suspense)
    participant Gallery as PhotoGalleryLayout.jsx (useSearchParams)
    participant Dialog as Native HTML5 <dialog>

    User->>App: Visit /
    App-->>User: Render <GallerySkeleton /> (min-height: 460px) while lazy chunk loads
    App->>Gallery: Mount PhotoGalleryLayout chunk

    User->>Gallery: Click "EVIDENCE" filter button
    Gallery->>User: setSearchParams({ category: 'evidence' }) -> URL /?category=evidence
    Gallery-->>User: Render filtered evidence cards (600x400 inline SVGs)

    User->>Gallery: Click photo card ("Open lightbox for ...")
    Gallery->>User: setSearchParams({ category: 'evidence', photoId: '1' })
    Gallery->>Dialog: useEffect detects selectedPhotoId -> dialogRef.current?.showModal()
    Dialog-->>User: Top-layer modal with focus trap & <dl> photo metadata

    User->>Dialog: Press Esc or click "✕ Close"
    Dialog->>Gallery: Native onClose -> setSearchParams({})
    Gallery-->>User: URL resets cleanly to / and focus returns
```

---

## 5. Route, Module & Dataset Reference

### 5.1. Application Routes (`src/App.jsx`)

| Path | Component | Loading / Accessibility Behavior |
| :--- | :--- | :--- |
| `/` (index) | `PhotoGalleryLayout` (lazy) | Wrapped in `<Suspense fallback={<GallerySkeleton />}>` (`role="status"`, `aria-busy="true"`, `aria-live="polite"`). |
| `/about` | `AboutPage` | Static guidelines panel explaining URL deep-linking and native `<dialog>` lightbox usage. |
| `*` | Inline fallback | Renders `<p role="alert">404: Page Not Found</p>`. |

### 5.2. Module Inventory

| File | Responsibility |
| :--- | :--- |
| [`index.html`](./index.html) | Sets `lang="en"`, viewport meta, SEO `<meta name="description">`, and `<script type="module" src="/src/main.jsx">`. |
| [`src/main.jsx`](./src/main.jsx) | Imports `src/index.css` and mounts `<App />` inside `<StrictMode>` via `createRoot`. |
| [`src/App.jsx`](./src/App.jsx) | Defines `RootLayout` (`<NavLink>` + `<Outlet>`), `GallerySkeleton`, `AboutPage`, and `<BrowserRouter>` routes. |
| [`src/components/PhotoGalleryLayout.jsx`](./src/components/PhotoGalleryLayout.jsx) | Preserves the 5-block Code Contract verbatim: URL query sync, URL-derived modal state, `dialogRef`, `useEffect` `showModal()`/`close()`, and `onClose={() => setSearchParams({})}`. |
| [`src/data/photos.js`](./src/data/photos.js) | Exports `PHOTOS` containing 4 `600x400` SVG data-URI entries across `'evidence'` (`#1`, `#2`) and `'venue'` (`#3`, `#4`). |
| [`src/index.css`](./src/index.css) | Enforces dark WCAG 2.2 AA palette (`#0f172a`/`#1e293b`/`#f8fafc`), `3px solid #38bdf8` `:focus-visible` outlines, `aspect-ratio: 3 / 2`, `.gallery-skeleton` `min-height: 460px`, and `dialog::backdrop`. |
