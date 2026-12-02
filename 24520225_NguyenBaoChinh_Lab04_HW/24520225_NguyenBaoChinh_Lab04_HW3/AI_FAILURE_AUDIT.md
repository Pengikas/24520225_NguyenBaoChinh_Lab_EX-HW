# AI Failure Audit — HW3 Photo & Evidence Gallery SPA

This audit documents common AI-generated antipatterns that were explicitly audited and prevented in this codebase:

1. **Custom `<div onClick>` Fake Modals Instead of Native `<dialog>`**
   - *Risk*: Breaks top-layer stacking, `Esc`-key dismissal, screen-reader modal semantics, and native focus trapping.
   - *Verification*: `src/components/PhotoGalleryLayout.jsx` uses `<dialog ref={dialogRef} onClose={() => setSearchParams({})}>` controlled via `showModal()` and `close()`.

2. **Drifting or Altering the Required 5-Block Code Contract**
   - *Risk*: Rewriting or omitting required hook structure or comments breaks contract compliance.
   - *Verification*: All 5 numbered Code Contract blocks (`1.` URL query sync, `2.` URL-derived `selectedPhotoId`, `3.` `dialogRef`, `4.` `useEffect` focus/open trigger, `5.` `onClose` URL sync) are preserved verbatim in `src/components/PhotoGalleryLayout.jsx`.

3. **Redundant State Synced with `useEffect`**
   - *Risk*: Storing `selectedPhotoId` or `activeCategory` in `useState` and syncing from URL params causes stale state and double renders.
   - *Verification*: Both values are derived directly on render from `useSearchParams()`.

4. **Missing Accessible Names & Focus Indicators (WCAG 2.2 AA)**
   - *Risk*: Image-only `<button>` triggers, icon close buttons (`✕ Close`), or toggle filters without ARIA attributes fail Lighthouse Accessibility checks.
   - *Verification*: Image triggers have `aria-label={`Open lightbox for ${photo.title}`}`, close button has `aria-label="Close photo lightbox"`, category buttons expose `aria-pressed`, and `src/index.css` defines `:focus-visible` outlines (`3px solid #38bdf8`).

5. **Unbounded Images or Unsized Suspense Fallbacks (`CLS > 0`)**
   - *Risk*: Missing intrinsic dimensions or zero-height loading placeholders shift page layout during hydration/chunk load.
   - *Verification*: Every `<img>` uses inline SVG data URIs with `width="600" height="400"` and CSS `aspect-ratio: 3 / 2`; `.gallery-skeleton` reserves `min-height: 460px`.

6. **Legacy Router v5 Patterns & Missing Document Metadata**
   - *Risk*: Using `<Switch>` from `react-router-dom` v5 or omitting `lang="en"` / `<meta name="description">` breaks modern React Router and fails Lighthouse SEO.
   - *Verification*: `src/App.jsx` uses `react-router` `<Routes>`/`<Route>`/`<Outlet>` and `index.html` includes `lang="en"` and `<meta name="description">`.
