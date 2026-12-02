# Task Decomposition & Contract-First Roadmap — Homework 3: Photo & Evidence Gallery SPA

## 1. Mandatory Development Workflow: Strict 4-Stage Contract-First Loop

All implementation tasks in **Homework 3** (`24520225_NguyenBaoChinh_Lab04_HW3` — *Production Multi-Route Photo & Evidence Gallery SPA*) follow the **Strict 4-Stage Contract-First Loop** defined in [`project-rules.md`](./project-rules.md):

```mermaid
flowchart LR
    C1["[1] CONTRACT\nDefine 5-Block Code Contract,\nMulti-Route Shell & WCAG/CLS"] --> C2["[2] FAIL TEST\nGuard .gitignore/docs,\nSEO meta & baseline lint"]
    C2 --> C3["[3] IMPLEMENT\nBuild photos.js, verbatim\nPhotoGalleryLayout & App.jsx"]
    C3 --> C4["[4] REFACTOR\nFinalize governance docs,\naudit & production build"]
```

Companion Homework 3 Documents:
- [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md)
- [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)
- [`project-rules.md`](./project-rules.md)

---

## 2. Homework 3 Milestone & Task Breakdown

### Milestone M0 — Repository Scaffolding & Governance Contract

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW3-M0.1** | Initialize local Git repository with `.gitignore` (`node_modules/`, `.env`, `dist/`) and `.env.example` (`VITE_APP_TITLE`). | None | `.gitignore`, `.env.example` | Build artifacts and secrets excluded from Git (`commit 08bf102`). | `[x]` |
| **HW3-M0.2** | Create initial governance files (`project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`). | HW3-M0.1 | Root governance Markdown scaffolds | Clean initial root commit (`commit 08bf102`). | `[x]` |

---

### Milestone M1 — Vite + React 19 + React Router Setup & SEO Shell

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW3-M1.1** | Scaffold Vite + React 19 (`^19.3.1`) and install `react-router` (`^8.5.3`) cleanly without overwriting `.gitignore` or governance files. | HW3-M0.2 | `package.json`, `package-lock.json`, `vite.config.js`, `src/main.jsx` | `npm install` completes cleanly; React 19 `createRoot` + `StrictMode` configured (`commit 1634eac`). | `[x]` |
| **HW3-M1.2** | Configure `index.html` with `lang="en"`, `<meta name="description">`, and `<title>Photo &amp; Evidence Gallery SPA</title>`. | HW3-M1.1 | `index.html` | Document metadata supports Lighthouse SEO checks (`commit 1634eac`). | `[x]` |

---

### Milestone M2 — Inline SVG Dataset & `PhotoGalleryLayout` Code Contract

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW3-M2.1** | Create `src/data/photos.js` with `makeSvg` inline SVG data-URI builder and `PHOTOS` (`evidence` & `venue` categories). | HW3-M1.1 | `src/data/photos.js` | 4 evidence/venue items render instantaneously at `600x400` with `CLS = 0` (`commit a9e2bbb`). | `[x]` |
| **HW3-M2.2** | Implement `src/components/PhotoGalleryLayout.jsx` keeping all 5 Code Contract blocks 100% verbatim. | HW3-M2.1 | `src/components/PhotoGalleryLayout.jsx` | Supports `?category=` filtering, `?photoId=` deep-linked native `<dialog>` `showModal()`/`close()`, and `onClose={() => setSearchParams({})}` (`commit a9e2bbb`). | `[x]` |

---

### Milestone M3 — Multi-Route Layout, Lazy `<Suspense>` & WCAG 2.2 AA Styles

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW3-M3.1** | Configure `src/App.jsx` with `<BrowserRouter>`, `<Routes>`, `<Route>`, `<NavLink>`, `<Outlet>`, `React.lazy`, `<Suspense fallback={<GallerySkeleton />}>`, `/about`, and `*` 404 fallback. | HW3-M2.2 | `src/App.jsx` | Route `/` lazy-loads `PhotoGalleryLayout`; `/about` renders guidelines; unknown routes display `role="alert"` 404 (`commit aa01714`). | `[x]` |
| **HW3-M3.2** | Author `src/index.css` with WCAG 2.2 AA contrast, `:focus-visible` outlines, `aspect-ratio: 3 / 2`, `min-height: 460px` skeleton, and native `dialog::backdrop`. | HW3-M3.1 | `src/index.css` | Accessible keyboard focus indicators and zero-CLS grid/lightbox layout (`commit aa01714`). | `[x]` |

---

### Milestone M4 — Verification Gates & Final Documentation

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW3-M4.1** | Complete `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, and `PROJECT_STRUCTURE.md`. | HW3-M3.2 | 4 root governance/architecture docs | Documents match exact files, commits, versions, and observed verification outputs (`commit 3cd606b` + docs expansion). | `[x]` |
| **HW3-M4.2** | Run `npm run lint`, `npm run build`, and Lighthouse preview audit (`http://localhost:4173`). | HW3-M4.1 | Verified `oxlint`, `dist/`, and Lighthouse metrics | `oxlint`: `0 warnings, 0 errors`; `vite build`: lazy chunk `PhotoGalleryLayout-*.js` built cleanly; Lighthouse Accessibility `100`, Best Practices `96`, SEO `92`. | `[x]` |
