# Task Decomposition & Contract-First Roadmap — Homework 4: SwipeDeck & FairPlay Appeal Portal

## 1. Mandatory Development Workflow: Strict 4-Stage Contract-First Loop

All implementation tasks in **Homework 4** (`24520225_NguyenBaoChinh_Lab04_HW4` — *Full-Stack SwipeDeck & FairPlay Appeal Portal*) follow the **Strict 4-Stage Contract-First Loop** defined in [`project-rules.md`](./project-rules.md):

```mermaid
flowchart LR
    C1["[1] CONTRACT\nLock Slide 31, 32, 33\nverbatim specifications"] --> C2["[2] FAIL TEST\nGuard .env, schema 400s,\n& Vite baseline"]
    C2 --> C3["[3] IMPLEMENT\nBuild server, SwipeDeck,\nPortal & App Router"]
    C3 --> C4["[4] REFACTOR\nVerify API/build/lint\n& finalize docs"]
```

Companion Homework 4 Documents:
- [`project-rules.md`](./project-rules.md)
- [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)

---

## 2. Homework 4 Milestone & Task Breakdown

### Milestone M0 — Repository Scaffolding & Governance Contract (Commit #1)

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW4-M0.1** | Initialize local Git repo with `.gitignore` (`node_modules/`, `.env`, `dist/`) and `.env.example` (`PORT`, `MONGODB_URI`, `CLIENT_ORIGIN`). | None | `.gitignore`, `.env.example` | Secrets and build outputs ignored by Git (`commit 5ebd3cf`). | `[x]` |
| **HW4-M0.2** | Create root governance doc scaffolds (`project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`). | HW4-M0.1 | Root governance Markdown files | Clean root commit (`commit 5ebd3cf`). | `[x]` |

---

### Milestone M1 — Backend Express + Mongoose Server Contract (Slide 32 — Commit #2)

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW4-M1.1** | Initialize `server/` ESM package (`"type": "module"`) with `express`, `cors`, `mongoose`, `dotenv`, plus local `server/.env`. | HW4-M0.2 | `server/package.json`, `server/package-lock.json`, `server/.env` | Dependencies installed cleanly; `server/.env` ignored by `.gitignore`. | `[x]` |
| **HW4-M1.2** | Define Mongoose models (`Profile`, `Swipe`), seed script (`seed.js`), and verbatim 4-block `server/server.js`. | HW4-M1.1 | `server/models/Profile.js`, `server/models/Swipe.js`, `server/seed.js`, `server/server.js` | `node seed.js` prints `Seeded profiles!` against MongoDB (`commit 108de92`). | `[x]` |

---

### Milestone M2 — Frontend SwipeDeck Contract (Slide 31 — Commit #3)

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW4-M2.1** | Scaffold Vite + React 19 (`client/`) with `react-router` and remove unused template clutter. | HW4-M0.2 | `client/package.json`, `client/index.html`, `client/vite.config.js`, `client/.oxlintrc.json`, `client/src/main.jsx` | Clean Vite scaffold with React 19 `createRoot` + `StrictMode` (`commit 3e2dcef`). | `[x]` |
| **HW4-M2.2** | Implement `SwipeState.jsx` (LIFO undo + derived score), `SwipeListeners.jsx` (keyboard + pointer gestures), and `SwipeDeck.jsx` verbatim. | HW4-M2.1 | `client/src/components/SwipeState.jsx`, `client/src/components/SwipeListeners.jsx`, `client/src/components/SwipeDeck.jsx` | Supports Arrow/Backspace + drag swipe, undo stack, and `POST /api/swipe` persistence (`commit 3e2dcef`). | `[x]` |

---

### Milestone M3 — FairPlayAppealPortal & SLA Timer Contract (Slide 33 — Commit #4)

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW4-M3.1** | Implement `useAppealSlaTimer.js` with Page Visibility API `visibilitychange` + `/api/server-time` resync. | HW4-M2.1 | `client/src/hooks/useAppealSlaTimer.js` | Countdown formats `HH:MM:SS` and resynchronizes on tab focus (`commit 37efff5`). | `[x]` |
| **HW4-M3.2** | Implement `FairPlayAppealPortal.jsx` with `<Routes>` (`/dossier/himass`, `/dossier/tanvuu`) and `useMemo` disproportionality matrix. | HW4-M3.1 | `client/src/components/FairPlayAppealPortal.jsx` | Computes `ratio`, `excessMonths`, and `verdict` (`DISPROPORTIONATE`) per dossier (`commit 37efff5`). | `[x]` |

---

### Milestone M4 — Multi-Route Integration & Styling (Commit #5)

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW4-M4.1** | Configure `client/src/App.jsx` (`<BrowserRouter>`, `<NavLink>`, `<Routes>`) and dark-slate layout styles in `client/src/index.css`. | HW4-M2.2, HW4-M3.2 | `client/src/App.jsx`, `client/src/index.css` | Seamless switching between `/` (`SwipeDeck`) and `/dossier/himass`, `/dossier/tanvuu` (`commit 9ee5222`). | `[x]` |

---

### Milestone M5 — Verification Gates & Final Documentation (Commit #6)

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW4-M5.1** | Verify live MongoDB + Express API endpoints (`GET /api/profiles`, `GET /api/server-time`, `POST /api/swipe` `201`/`400`), `vite build`, `oxlint`, and Vite dev server. | HW4-M4.1 | Verified running `:4000` & `:5173` servers + clean `dist/` | All HTTP checks, `vite build`, and `oxlint` (`0 warnings, 0 errors`) pass. | `[x]` |
| **HW4-M5.2** | Finalize `project-rules.md`, `TASK_DECOMPOSITION.md`, and `AI_FAILURE_AUDIT.md` with observed outputs and commit. | HW4-M5.1 | Finalized root governance docs | 6 clean atomic commits visible via `git log --graph --oneline --decorate` with empty `git status --short` (`commit b3d8b62`). | `[x]` |

---

### Milestone M6 — 4-Way Swipe Animations & Full English Localization (Commits #7–#9)

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW4-M6.1** | Translate MongoDB seed profiles (`vibe`, `bio`, `Thao Vy`) to English in `server/seed.js` and re-seed database. | HW4-M5.2 | `server/seed.js` | `node seed.js` prints `Seeded profiles!`; `GET /api/profiles` returns English descriptions (`commit 7e69c26`). | `[x]` |
| **HW4-M6.2** | Add 4-way drag/keyboard swipe animations (`Right = Like`, `Left = Pass`, `Up = Up`, `Down / Backspace = Undo`), directional badges, stacked preview card, and English UI across `client/`. | HW4-M6.1 | `client/index.html`, `client/src/components/SwipeListeners.jsx`, `client/src/components/SwipeDeck.jsx`, `client/src/index.css` | All Vietnamese strings removed; `oxlint` (`0 warnings, 0 errors`) and `vite build` pass (`commit d47d134`). | `[x]` |
| **HW4-M6.3** | Update `project-rules.md`, `TASK_DECOMPOSITION.md`, and `AI_FAILURE_AUDIT.md` with M6 deliverables and verification results. | HW4-M6.2 | Updated governance docs | 9 clean atomic commits in `git log`, zero deleted files, and clean `git status --short` (Commit #9). | `[x]` |


---

## 3. Sprint 2: Handcam POV 60fps Reels & Atomic Petition Counter (Lab 5 Exercise 1.1 & 1.2)

### Milestone S2 — Handcam POV 60fps Reels, Auto-Pause Telemetry & Atomic Petition Stress Test

| Task ID | Description | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :---: |
| **S2-1** | Implement Exercise 1.2 backend (`Reel` numeric `endorsements` schema, `/api/v2/reels` routes, atomic `$inc`, Express 5 error handler, and `npm run seed`). | `server/models/Reel.js`, `server/routes/reels.js`, `server/seedReels.js`, `server/server.js`, `server/package.json` | `cd server && npm run seed` seeds 3 Handcam POV telemetry reels (`12`, `19`, `27`); `PATCH /api/v2/reels/:id/endorse` uses atomic `$inc`. | `[x]` |
| **S2-2** | Implement Exercise 1.1 vertical reels UI (`100dvh`, `scroll-snap-type: y mandatory`, `object-fit: cover`, `IntersectionObserver({ threshold: 0.75 })`, native CSS `@keyframes` marquee, `≥ 44×44px` buttons) and `/reels` route. | `client/src/components/ReelCard.jsx`, `client/src/components/ReelsFeed.jsx`, `client/src/components/ReelsFeed.css`, `client/src/App.jsx` | Zero-dep UI renders full-bleed 60fps reels and keeps all Lab 4 routes intact. | `[x]` |
| **S2-3** | Add Sprint 2 Handcam POV context banner (~66% PGS viewership drop & Handcam telemetry petition) and update `seedReels.js` copy. | `client/src/components/ReelsFeed.jsx`, `client/src/components/ReelsFeed.css`, `server/seedReels.js` | Context banner visible on `/reels`; seeded titles/descriptions reflect Handcam POV 60fps & telemetry verification. | `[x]` |
| **S2-4** | Add Auto-Pause verification telemetry (`PLAYING`/`PAUSED` badge + `[Reels] PLAY/PAUSE <id>` console logs) and Atomic Petition simultaneous-click + **Stress Test ×10** (`Promise.all` + monotonic `Math.max`). | `client/src/components/ReelCard.jsx`, `client/src/components/ReelsFeed.jsx`, `client/src/components/ReelsFeed.css` | Rapid scroll pauses background clips cleanly; rapid/10× parallel clicks increment by `+10` with `Before: X → After: X + 10 (Atomic OK)` UI feedback. | `[x]` |
| **S2-5** | Update governance docs and verify `vite build`, `oxlint`, `npm run seed`, and 10× concurrent `$inc`. | `PROJECT_STRUCTURE.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, `project-rules.md` | 0 build/lint errors, clean seed, `+10` exact concurrency result, and atomic Sprint 2 commit. | `[x]` |
