# Project Rules — HW3 Photo & Evidence Gallery SPA

## 1. Tech Stack & Routing Standards
- **Framework**: React 19 + Vite SPA (`src/main.jsx` using `createRoot` + `StrictMode`).
- **Routing**: Modern React Router (`react-router`) declarative routing via `<BrowserRouter>`, `<Routes>`, `<Route>`, `<NavLink>`, `<Outlet>`, and `useSearchParams()`.
  - **Banned**: Legacy React Router v5 `<Switch>` / `<Redirect>` or `react-router-dom` v5 patterns.
- **Code Splitting**: Route-level lazy loading via `React.lazy(() => import('./components/PhotoGalleryLayout'))` wrapped in `<Suspense fallback={<GallerySkeleton />}>`.

## 2. Modal & URL State Synchronization (Code Contract)
- **Native HTML5 `<dialog>`**: Use `<dialog ref={dialogRef}>` controlled with `.showModal()` and `.close()` for top-layer rendering, built-in `Esc` dismissal, and native focus trapping.
  - **Banned**: Third-party modal libraries or custom `<div onClick>` overlay backdrops.
- **Single Source of Truth**: Derive `selectedPhotoId` (`searchParams.get('photoId')`) and `activeCategory` (`searchParams.get('category') || 'all'`) directly from `useSearchParams()`.
  - **Banned**: Mirroring or syncing derived URL state into redundant `useState` via `useEffect`.
- **Immutable Code Contract**: All 5 Code Contract blocks in `src/components/PhotoGalleryLayout.jsx` must remain intact verbatim.

## 3. Accessibility (WCAG 2.2 AA) & Performance (`CLS = 0`)
- **Labels & Semantics**:
  - Every interactive image trigger and dialog close button must have an explicit `aria-label`.
  - Filter buttons must expose active state with `aria-pressed`.
  - Use semantic landmarks (`<nav>`, `<main>`, `<section>`, `<header>`, `<figure>`, `<figcaption>`, `<dl>`).
  - Loading fallback must expose `role="status"`, `aria-busy="true"`, and `aria-live="polite"`.
- **Focus & Contrast**:
  - Maintain `>= 4.5:1` text contrast (`#f8fafc` / `#e2e8f0` on `#0f172a` / `#1e293b`, `#ffffff` on `#2563eb` / `#dc2626`).
  - Provide visible `:focus-visible` focus rings (`3px solid #38bdf8`, `outline-offset: 2px`).
- **Zero Layout Shift (`CLS = 0`)**:
  - All `<img>` elements declare explicit `width="600"` and `height="400"` plus CSS `aspect-ratio: 3 / 2`.
  - Inline SVG data URIs avoid network image pop-in.
  - `.gallery-skeleton` reserves `min-height: 460px` during lazy chunk loading.
- **SEO**: `index.html` declares `lang="en"`, `<meta name="description">`, and a descriptive `<title>`.
