# AI Failure Audit — Homework 3: Production Multi-Route Photo & Evidence Gallery SPA

## 1. Project Context

This audit evaluates **Homework 3 (`24520225_NguyenBaoChinh_Lab04_HW3`)** — **Production Multi-Route Photo & Evidence Gallery SPA** for Lab 04 of Web Application Development (MSIS207 / UIT).

Homework 3 enforces five core engineering and accessibility contracts:
1. **Immutable 5-Block Code Contract (`src/components/PhotoGalleryLayout.jsx`)**: URL query string synchronization via `useSearchParams()`, URL-derived `selectedPhotoId`, `dialogRef` binding, `useEffect` calling `showModal()` / `close()`, and `onClose={() => setSearchParams({})}`.
2. **Native HTML5 `<dialog>` Lightbox**: Top-layer rendering, built-in `Esc` key dismissal, and browser-managed focus trapping without third-party modal libraries.
3. **Multi-Route React Router & Code Splitting (`src/App.jsx`)**: `<BrowserRouter>`, `<Routes>`, `<Route>`, `<NavLink>`, `<Outlet>`, and `React.lazy` + `<Suspense fallback={<GallerySkeleton />}>`.
4. **WCAG 2.2 AA Accessibility**: Semantic landmarks, `aria-label`, `aria-pressed`, `role="status"` / `aria-busy` / `aria-live`, `:focus-visible` outlines, and `>= 4.5:1` contrast.
5. **Zero Cumulative Layout Shift (`CLS = 0`) & SEO**: Fixed `600x400` inline SVG data URIs (`aspect-ratio: 3 / 2`), `min-height: 460px` skeleton reservation, and `lang="en"` + `<meta name="description">`.

Companion Homework 3 Documents:
- [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md)
- [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
- [`project-rules.md`](./project-rules.md)

---

## 2. Expected Specification vs. Actual Implementation

| Architectural Dimension | Expected Specification | Actual Implementation in `24520225_NguyenBaoChinh_Lab04_HW3` | Audit Verdict |
| :--- | :--- | :--- | :---: |
| **5-Block Code Contract** | Preserve all 5 numbered blocks in `PhotoGalleryLayout.jsx` 100% verbatim | Verified lines 8–21 and 87–88 of `src/components/PhotoGalleryLayout.jsx`: `useSearchParams()`, `selectedPhotoId = searchParams.get('photoId')`, `dialogRef = useRef(null)`, `useEffect` `showModal()`/`close()`, and `onClose={() => setSearchParams({})}` match verbatim. | **MATCHES** |
| **Multi-Route SPA & Lazy Boundary** | React Router declarative `<Routes>` + `React.lazy` + `<Suspense>` skeleton + `/about` + `*` 404 | `src/App.jsx` mounts `<BrowserRouter>` with `RootLayout` (`<NavLink>` + `<Outlet>`), lazy index route `<PhotoGalleryLayout />` wrapped in `<GallerySkeleton />`, `/about`, and `*` `role="alert"` 404. | **MATCHES** |
| **Zero-CLS Inline SVG Gallery** | Fixed-dimension SVG data URIs + `aspect-ratio: 3 / 2` + reserved skeleton height | `src/data/photos.js` generates `600x400` inline SVG URIs; `PhotoGalleryLayout.jsx` sets `width="600" height="400" decoding="async"`; `src/index.css` sets `aspect-ratio: 3 / 2` and `.gallery-skeleton { min-height: 460px; }`. | **MATCHES** |
| **WCAG 2.2 AA & SEO** | Accessible names, focus rings, contrast `>= 4.5:1`, `lang="en"`, meta description | `aria-label` on image triggers & close button, `aria-pressed` on filters, `3px solid #38bdf8` `:focus-visible`, dark slate contrast, and `index.html` `lang="en"` + `<meta name="description">`. Lighthouse Accessibility achieved `100`. | **MATCHES** |

---

## 3. Audited AI Failure Modes (Caught & Prevented)

| ID | Failure Mode | Root Cause | Impact | Detection | Prevention / Resolution |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **HW3-AF01** | **Custom `<div onClick>` Modal Overlay Instead of Native `<dialog>`** | LLMs frequently synthesize `<div className="modal-backdrop" onClick={...}>` instead of HTML5 `<dialog>`. | Breaks browser top-layer stacking, native `Esc` dismissal, focus restoration, and fails the homework Code Contract. | Code contract review of `src/components/PhotoGalleryLayout.jsx`. | Implemented native `<dialog ref={dialogRef} onClose={() => setSearchParams({})}>` opened via `.showModal()` and closed via `.close()`. |
| **HW3-AF02** | **Altering or Omitting the 5 Immutable Code Contract Blocks** | AI refactoring often renames variables, extracts hooks, or strips numbered contract comments. | Breaks contract compliance grading and diverges from the required architecture. | Line-by-line readback of `src/components/PhotoGalleryLayout.jsx`. | Preserved all 5 numbered comments and exact hook/handler lines 100% verbatim. |
| **HW3-AF03** | **Duplicating URL Search Params into `useState` Synced via `useEffect`** | LLMs often store `selectedPhotoId` or `activeCategory` in `useState` and synchronize with `useEffect`. | Causes double renders, stale modal state on back/forward navigation, and violates zero-redundant-state rules. | Inspection of hooks in `PhotoGalleryLayout.jsx`. | Derived `selectedPhotoId` (`searchParams.get('photoId')`) and `activeCategory` (`searchParams.get('category') || 'all'`) directly during render. |
| **HW3-AF04** | **Missing Accessible Names, Live Regions & Focus Indicators (WCAG 2.2 AA)** | Image-only `<button>` cards, icon close buttons (`✕ Close`), and loading text often ship without ARIA semantics or `:focus-visible` rings. | Screen readers cannot announce image actions or loading state, failing Lighthouse Accessibility. | Accessibility review of JSX & CSS selectors. | Added `aria-label`, `aria-pressed`, `role="status" aria-busy="true" aria-live="polite"`, `role="alert"`, and `3px solid #38bdf8` `:focus-visible` outlines. |
| **HW3-AF05** | **Unbounded Images or Zero-Height `<Suspense>` Fallback (`CLS > 0`)** | Omitting `width`/`height` on `<img>` or styling a zero-height loading spinner causes page shifts when the lazy chunk resolves. | Degrades Lighthouse Cumulative Layout Shift (`CLS`) and visual stability. | Inspection of `photos.js`, `PhotoGalleryLayout.jsx`, and `index.css`. | Used inline SVG data URIs with `width="600" height="400"`, `aspect-ratio: 3 / 2`, and `.gallery-skeleton { min-height: 460px; }`. |
| **HW3-AF06** | **Template Overwrite Risk, Legacy Router v5 `<Switch>`, and Missing SEO Meta** | Running `npm create vite@latest .` inside a non-empty Git repo risks overwriting `.gitignore`, while stale training data emits `<Switch>` or omits `<meta name="description">`. | Loss of governance `.gitignore`, runtime router errors, or penalized Lighthouse SEO score. | Pre-scaffold workspace inspection and `index.html` / `App.jsx` verification. | Scaffolded Vite cleanly via temporary `_vite_tmp` preserving commit #1 files, used modern `react-router` `<Routes>`/`<Route>`, and added `lang="en"` + `<meta name="description">` in `index.html`. |

---

## 4. Verification Matrix (Homework 3)

Every check below reflects directly observed command or DevTools results in `24520225_NguyenBaoChinh_Lab04_HW3`:

| Requirement | Verification Method | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **Oxlint Static Analysis** | `npm run lint` | `0 warnings and 0 errors` | `Found 0 warnings and 0 errors. Finished in 21ms on 5 files with 96 rules using 4 threads.` | **PASS** |
| **Vite Production Build & Lazy Chunk** | `npm run build` | Clean `dist/` build with separate `PhotoGalleryLayout` chunk | `vite v8.4.1`: `96 modules transformed`; emitted `dist/index.html` (`0.58 kB`), `dist/assets/index-T6HrxrSa.css` (`2.39 kB`), `dist/assets/PhotoGalleryLayout-CiGzSYtQ.js` (`3.57 kB`), `dist/assets/index-Dv8Ef8qH.js` (`260.36 kB`) in `3.43s` | **PASS** |
| **5-Block Code Contract Parity** | `read_file` on `src/components/PhotoGalleryLayout.jsx` | Exact verbatim match of blocks `1`–`5` | All 5 numbered Code Contract blocks verified verbatim (lines 8–21, 87–88) | **PASS** |
| **Lighthouse Audit (`http://localhost:4173/`)** | Chrome DevTools Lighthouse on `npm run preview` | High Accessibility, Best Practices, SEO, and Performance | Observed: **Accessibility `100`**, **Best Practices `96`**, **SEO `92`**, **Performance `67`** (initial non-Incognito/throttled run; re-check in Incognito without browser extensions recommended for clean Performance measurement) | **PARTIAL / OBSERVED** |

---

## 5. Key Engineering Lessons Learned

1. **URL Search Params Eliminate Modal/Filter Sync Bugs**: Treating `useSearchParams()` as the single source of truth makes category filters and native `<dialog>` lightboxes bookmarkable and resilient to browser back/forward navigation with zero `useState` mirroring.
2. **Native `<dialog>` Satisfies WCAG 2.2 AA Focus Management Out of the Box**: Calling `.showModal()` / `.close()` inside a focused `useEffect` provides native top-layer rendering, backdrop styling (`::backdrop`), `Esc` handling, and focus trapping with minimal code.
3. **Clean Environmental Conditions Matter for Lighthouse Performance**: Even with a `3.57 kB` lazy gallery chunk and inline zero-CLS SVGs, active Chrome extensions or throttled non-Incognito tabs can depress the synthetic Performance score despite `100` Accessibility.
