# Task Decomposition — HW3 Photo & Evidence Gallery SPA

## Sprint 1: Repository Initialization & Governance Scaffolding
- **Commit**: `init: scaffold HW3 repo and required governance files`
- **Deliverables**: `.gitignore`, `.env.example`, `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md` initialized under local Git version control.

## Sprint 2: Vite + React 19 + React Router Setup & SEO Shell
- **Commit**: `chore: initialize Vite React 19 app with React Router v7`
- **Deliverables**: `package.json`, `package-lock.json`, `vite.config.js`, `src/main.jsx`, and `index.html` configured with `lang="en"` and `<meta name="description">`.

## Sprint 3: Evidence Dataset & `PhotoGalleryLayout` Code Contract
- **Commit**: `feat(gallery): implement PhotoGalleryLayout with useSearchParams and native dialog`
- **Deliverables**:
  - `src/data/photos.js`: Self-contained `makeSvg` generator and `PHOTOS` dataset (`evidence` and `venue` categories) with fixed `600x400` dimensions.
  - `src/components/PhotoGalleryLayout.jsx`: URL-synchronized filtering (`?category=...`) and deep-linked native HTML5 `<dialog>` lightbox (`?photoId=...`) preserving all 5 Code Contract blocks verbatim.

## Sprint 4: Multi-Route Architecture, Lazy Suspense & WCAG 2.2 AA Styling
- **Commit**: `feat(router): add React Router v7 layout, lazy Suspense boundary, and WCAG 2.2 AA styles`
- **Deliverables**:
  - `src/App.jsx`: `<BrowserRouter>`, `<Routes>`, `<Route>` (`/` index, `/about`, `*` 404 fallback), `<RootLayout>` with `<NavLink>` & `<Outlet>`, and `React.lazy` + `<Suspense fallback={<GallerySkeleton />}>`.
  - `src/index.css`: Dark high-contrast palette, `:focus-visible` outlines, `aspect-ratio: 3 / 2`, `min-height: 460px` skeleton reservation, and native `dialog::backdrop` styles.

## Sprint 5: Governance Documentation & Final Audit
- **Commit**: `docs: finalize project-rules, TASK_DECOMPOSITION, and AI_FAILURE_AUDIT`
- **Deliverables**: Completed `project-rules.md`, `TASK_DECOMPOSITION.md`, and `AI_FAILURE_AUDIT.md`, followed by production build verification (`npm run build`).
