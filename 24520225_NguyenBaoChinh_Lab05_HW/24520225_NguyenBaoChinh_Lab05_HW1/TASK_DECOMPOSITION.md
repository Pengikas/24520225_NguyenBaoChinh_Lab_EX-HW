# Task Decomposition & Contract-First Roadmap — Lab 05 Homework 1 (`#JusticeForHimassTanVuu`)

## 1. Mandatory Development Workflow: Strict 4-Stage Contract-First Loop

Every milestone across **Lab 05 Homework 1 (`#JusticeForHimassTanVuu` Telemetry Reels Platform)** executes the **Strict 4-Stage Contract-First Loop** established in [`project-rules.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/project-rules.md):

```mermaid
flowchart LR
    S1["[1] CONTRACT\nDefine Mongoose schemas,\nAPI routes & UI specs"] --> S2["[2] FAIL TEST\nVerify missing index, 409\nor lint/build/media gate"]
    S2 --> S3["[3] IMPLEMENT\nWrite Express 5, Mongoose 8\n& React 19 modules"]
    S3 --> S4["[4] REFACTOR\nHarden seeding, local 60fps\nMP4s & verify all gates"]
```

### Stage Definitions
- **`[1] CONTRACT`**: Define Mongoose 8 schemas (`Reel`, `AppealSignature`), compound unique index `{ reelId: 1, voterHash: 1 }`, REST endpoints (`/api/health`, `/api/v2/reels`, `/api/v2/case-timeline`, `/api/v2/reels/:id/endorse`), and React 19 UI invariants (`100dvh` scroll-snap, `IntersectionObserver`, Zero-Effect `useMemo`, `AbortController`, Pure CSS `@keyframes`, WCAG 2.2 AA).
- **`[2] FAIL TEST`**: Confirm error boundaries and failure conditions (`400` invalid ID/`voterHash`, `404` missing reel, `409` duplicate `E11000`, external `403` sample MP4 failure).
- **`[3] IMPLEMENT`**: Build minimal, modular backend (`server/`) and frontend (`client/`) code matching the Code Contract Reference (Part 2, Slide 30).
- **`[4] REFACTOR`**: Upgrade `seed.js` to idempotent `$set` metadata + `$setOnInsert` counts, replace blocked external MP4 URLs with local 60fps H.264 clips, harden muted autoplay, and pass all verification gates.

Companion documents:
- For architecture and file catalog, see [`PROJECT_STRUCTURE.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/PROJECT_STRUCTURE.md).
- For root-cause analysis of failure modes, see [`AI_FAILURE_AUDIT.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/AI_FAILURE_AUDIT.md).
- For governance rules and commit policy, see [`project-rules.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/project-rules.md).

---

## 2. Milestone Breakdown (`G0` — `G6`)

### G0 — Repository Scaffold & Environment Governance

- **`[1] CONTRACT`**: Initialize `main` branch, exclude `node_modules/`, `dist/`, `client/dist/`, `.env`, `server/.env`, `client/.env`, `.DS_Store`, and `*.log` via `.gitignore`, and publish `.env.example`.
- **`[2] FAIL TEST`**: Without `.gitignore`, `server/.env` and `node_modules/` risk accidental staging into Git history.
- **`[3] IMPLEMENT`**: Create `.gitignore`, `.env.example`, and initial `README.md`.
- **`[4] REFACTOR`**: Record clean root commit (`306f6b8`).

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **G0.1** | Initialize Git repository on `main` and create `.gitignore`, `.env.example`, and `README.md`. | Empty workspace | `.gitignore`, `.env.example`, `README.md` | `git status` clean; `.env` and `node_modules/` ignored (`commit 306f6b8`). | `[x]` |

---

### G1 — Backend Data Layer: Mongoose 8 Models, Unique Index & Sept 23, 2026 Seed

- **`[1] CONTRACT`**:
  - `Reel` (`caseCode` unique, `playerTag` enum `['Himass', 'TanVuu']`, `tournamentStage` enum `['PGS Group Stage', 'PGS Grand Finals', 'PUBG Nations Cup', 'Handcam Audit Lab']`, embedded `telemetrySchema`, `endorseCount` min `0`).
  - `AppealSignature` with compound unique index `{ reelId: 1, voterHash: 1 }`.
  - `CASE_TIMELINE` (`CASE-2026-0923-VN-PUBG`, `banAnnouncementDate: '2026-09-23'`) and 4 `SEED_REELS`.
- **`[2] FAIL TEST`**: Duplicate `{ reelId, voterHash }` insertion must throw MongoDB `E11000` once `syncIndexes()` completes.
- **`[3] IMPLEMENT`**: Create `server/package.json`, `db.js`, `Reel.js`, `AppealSignature.js`, `caseData.js`, `seed.js`, and untracked `server/.env`.
- **`[4] REFACTOR`**: Verify `npm --prefix server run seed` outputs `Total reels in DB: 4`.

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **G1.1** | Initialize `server/` (`"type": "module"`) with Express 5, Mongoose 8, `cors`, `dotenv`, `supertest`. | G0.1 | `server/package.json`, `server/package-lock.json`, `server/.env` | Dependencies installed cleanly (`express@^5.3.0`, `mongoose@^8.24.13`). | `[x]` |
| **G1.2** | Implement `connectDB`, `Reel`, and `AppealSignature` (with unique `{ reelId: 1, voterHash: 1 }`). | G1.1 | `server/src/config/db.js`, `Reel.js`, `AppealSignature.js` | Compound unique index synced cleanly in MongoDB (`commit 929a330`). | `[x]` |
| **G1.3** | Author `CASE_TIMELINE` (Sept 23, 2026) + 4 `SEED_REELS` and execute `npm --prefix server run seed`. | G1.2 | `server/src/data/caseData.js`, `server/src/seed.js` | `[Seed] Total reels in DB: 4` verified on `justice_himass_tanvuu` (`commit 929a330`). | `[x]` |

---

### G2 — Express 5 API & Idempotent Atomic `$inc` Contract

- **`[1] CONTRACT`**:
  - `GET /api/health` → `{ status: 'ok' }`
  - `GET /api/v2/reels` → filtered reels annotated with `endorsedByMe` when `voterHash` is passed
  - `GET /api/v2/case-timeline` → `CASE_TIMELINE`
  - `PATCH /api/v2/reels/:id/endorse` → `AppealSignature.create()` then atomic `$inc: { endorseCount: 1 }`; `errorHandler` maps `err.code === 11000` to **HTTP 409**.
- **`[2] FAIL TEST`**: Invalid ObjectId returns `400`, short `voterHash` returns `400`, missing reel returns `404`, duplicate vote returns `409` (`E11000`).
- **`[3] IMPLEMENT`**: Write `errorHandler.js`, `reels.js`, `app.js`, and `index.js`.
- **`[4] REFACTOR`**: Rely on Express 5 native async error forwarding without redundant `try/catch` blocks.

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **G2.1** | Implement `errorHandler` mapping `11000` (`409`), `CastError` (`400`), and `ValidationError` (`400`). | G1.2 | `server/src/middleware/errorHandler.js` | Returns `{ error: 'DUPLICATE_ENDORSEMENT', code: 'E11000' }` on `11000` (`commit 7431e65`). | `[x]` |
| **G2.2** | Implement `reelsRouter`, `createApp()`, and `bootstrap()` on `:4000`. | G2.1, G1.3 | `reels.js`, `app.js`, `index.js` | Server connects to MongoDB, syncs indexes, and serves `/api/v2/*` (`commit 7431e65`). | `[x]` |

---

### G3 — Frontend Core: `100dvh` Scroll-Snap Reels Feed, 60fps `IntersectionObserver` & Pure CSS HUD

- **`[1] CONTRACT`**:
  - Vite dev proxy `/api` → `http://localhost:4000`.
  - `.reels-feed` & `.reel-slide` enforce `100dvh` `scroll-snap-type: y mandatory`.
  - `ReelCard` uses `IntersectionObserver` (`threshold: 0.75`) with guarded `video.play().catch()`.
  - `RecoilTelemetryHUD` uses Pure CSS `@keyframes telemetry-marquee` with `@media (prefers-reduced-motion: reduce)`.
- **`[2] FAIL TEST`**: Verify `ReelsFeed` uses stable `reel._id` keys and renders an accessible empty state with `Reset Filters`.
- **`[3] IMPLEMENT`**: Scaffold `client/` via Vite React and create `vite.config.js`, `index.css`, `RecoilTelemetryHUD.jsx`, `ReelCard.jsx`, and `ReelsFeed.jsx`.
- **`[4] REFACTOR`**: Ensure high-contrast WCAG 2.2 AA `:focus-visible` outlines (`3px solid var(--cyan)`).

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **G3.1** | Scaffold Vite React app (`client/`) and configure `/api` proxy in `vite.config.js`. | G2.2 | `client/package.json`, `client/vite.config.js` | Vite `v8.4.2` + React `^19.3.1` ready (`commit 3e64bfe`). | `[x]` |
| **G3.2** | Implement `index.css`, `RecoilTelemetryHUD`, `ReelCard`, and `ReelsFeed`. | G3.1 | `index.css`, `RecoilTelemetryHUD.jsx`, `ReelCard.jsx`, `ReelsFeed.jsx` | `100dvh` scroll-snap, `IntersectionObserver` playback, CSS marquee (`commit 3e64bfe`). | `[x]` |

---

### G4 — Zero-Effect Derived Filtering, `AbortController`, WCAG 2.2 AA Controls & Case Timeline Modal

- **`[1] CONTRACT`**:
  - `useReelsFeed` generates persistent `voterHash`, fetches reels + timeline with `AbortController`, and handles `PATCH /endorse` (`200` / `409`).
  - `App.jsx` derives `filteredReels` inside `useMemo` (Zero-Effect).
  - `FilterHeader` uses native `<button type="button" aria-pressed={...}>`.
  - `CaseTimelineModal` uses `role="dialog" aria-modal="true"`.
- **`[2] FAIL TEST`**: Aborted fetches on unmount (`StrictMode`) must silently ignore `AbortError`; `409` responses must mark `endorsedByMe: true` without incrementing count.
- **`[3] IMPLEMENT`**: Write `useReelsFeed.js`, `FilterHeader.jsx`, `CaseTimelineModal.jsx`, and `App.jsx`.
- **`[4] REFACTOR`**: Verify `oxlint` passes with `0 warnings` and `0 errors`.

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **G4.1** | Implement `useReelsFeed` hook with `AbortController` and `409` handling. | G3.2 | `client/src/hooks/useReelsFeed.js` | Cancels stale fetches cleanly; handles `200` and `409` (`commit ced3152`). | `[x]` |
| **G4.2** | Implement `FilterHeader`, `CaseTimelineModal`, and Zero-Effect `useMemo` filtering in `App.jsx`. | G4.1 | `FilterHeader.jsx`, `CaseTimelineModal.jsx`, `App.jsx` | Instant player/stage filtering and accessible timeline modal (`commit ced3152`). | `[x]` |

---

### G5 — Integration Testing, Media Resiliency Fix & Production Verification

- **`[1] CONTRACT`**:
  - Integration test verifies `1st vote → 200 (count 10→11)`, `2nd vote → 409 (E11000)`, DB count remains `11`.
  - All 4 seeded `videoUrl` endpoints return HTTP `200` playable H.264 `60fps` MP4 clips.
- **`[2] FAIL TEST`**: External Google sample MP4 URLs returned **HTTP 403 Forbidden**, leaving `<video>` black in browser.
- **`[3] IMPLEMENT`**: Write `server/tests/endorse.test.js` and `README.md`; generate 4 local `1280x720` `60fps` H.264 MP4 clips into `client/public/videos/`; update `caseData.js`, `seed.js`, and `ReelCard.jsx`.
- **`[4] REFACTOR`**: Clean `.sb-*` staging temp files, re-seed MongoDB, and verify `npm --prefix server test` + `npm --prefix client run build` + `npm --prefix client run lint`.

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **G5.1** | Write Supertest integration test (`endorse.test.js`) and Code Contract `README.md`. | G4.2 | `server/tests/endorse.test.js`, `README.md` | `npm --prefix server test` passes 1/1 (`commit ccc53df`). | `[x]` |
| **G5.2** | Replace 403 external MP4 URLs with 4 local 60fps H.264 clips, harden `ReelCard` muted autoplay, and make `seed.js` update metadata idempotently. | G5.1 | `client/public/videos/evd-*.mp4`, `caseData.js`, `seed.js`, `ReelCard.jsx` | All 4 MP4s bundled into `client/dist/videos/`; DB updated to `/videos/evd-*.mp4` (`commit 0617532`). | `[x]` |

---

### G6 — Governance & Engineering Documentation Suite

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **G6.1** | Author and commit `project-rules.md`. | G5.2 | `project-rules.md` | Isolated atomic commit (`docs: define project governance`, `commit 3744514`). | `[x]` |
| **G6.2** | Author and commit `PROJECT_STRUCTURE.md`. | G6.1 | `PROJECT_STRUCTURE.md` | Isolated atomic commit (`docs: document project structure`). | `[x]` |
| **G6.3** | Author and commit `TASK_DECOMPOSITION.md`. | G6.2 | `TASK_DECOMPOSITION.md` | Isolated atomic commit (`docs: add task decomposition`). | `[x]` |
| **G6.4** | Author and commit `AI_FAILURE_AUDIT.md`. | G6.3 | `AI_FAILURE_AUDIT.md` | Isolated atomic commit (`docs: record AI failure audit`). | `[x]` |
