# AI Failure Audit — Homework 4: SwipeDeck & FairPlay Appeal Portal

## 1. Project Context

This audit evaluates **Homework 4 (`24520225_NguyenBaoChinh_Lab04_HW4`)** — **Full-Stack SwipeDeck & FairPlay Appeal Portal** for Lab 04 of Web Application Development (MSIS207 / UIT).

Homework 4 enforces three verbatim Code Contracts alongside full-stack integration and governance hygiene:
1. **Slide 32 Backend Contract (`server/server.js`)**: `MONGODB_URI` security guard, modern Mongoose connection syntax without deprecated flags, `GET /api/profiles` with `.lean()`, `POST /api/swipe` wrapped in `try/catch` (`201`/`400`), and `GET /api/server-time`.
2. **Slide 31 SwipeDeck Contract (`SwipeState.jsx`, `SwipeListeners.jsx`, `SwipeDeck.jsx`)**: Immutable LIFO undo stack (`prev.slice(0, -1)`), render-derived asymmetric `score` (`+10` / `-5`), keyboard (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`Backspace`) and pointer (`dx > 50` / `dx < -50`) listeners, and `AbortController` fetch lifecycle.
3. **Slide 33 FairPlay Appeal Portal Contract (`useAppealSlaTimer.js`, `FairPlayAppealPortal.jsx`)**: Tab-drift-resistant SLA countdown hook using Page Visibility API (`visibilitychange` + `/api/server-time` resync), declarative React Router sub-routes (`/dossier/himass`, `/dossier/tanvuu`), and `useMemo` disproportionality matrix (`ratio`, `excessMonths`, `verdict`).

Companion Homework 4 Documents:
- [`project-rules.md`](./project-rules.md)
- [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)

---

## 2. Expected Specification vs. Actual Implementation

| Architectural Dimension | Expected Specification | Actual Implementation in `24520225_NguyenBaoChinh_Lab04_HW4` | Audit Verdict |
| :--- | :--- | :--- | :---: |
| **Slide 32 — Express + Mongoose Server** | Verbatim 4-block `server/server.js` + `Profile` & `Swipe` models + `seed.js` + `/api/server-time` | `server/server.js` preserves all 4 numbered contract blocks verbatim on `express ^5.3.0` and `mongoose ^9.13.1` with ESM (`"type": "module"`). | **MATCHES** |
| **Slide 31 — SwipeDeck & Gestures** | Verbatim `SwipeState.jsx`, `SwipeListeners.jsx`, and `SwipeDeck.jsx` | LIFO `history` stack, derived `score`, keyboard/pointer listeners, `AbortController` profile load, and optimistic `POST /api/swipe` match 100% verbatim. | **MATCHES** |
| **Slide 33 — FairPlay Portal & SLA Hook** | Verbatim `useAppealSlaTimer.js` and `FairPlayAppealPortal.jsx` | `visibilitychange` resync against `http://localhost:4000/api/server-time`, `useMemo` `computeMatrix`, and `<Routes>` for `Himass` & `TanVuu` match 100% verbatim. | **MATCHES** |
| **App Integration & Atomic Git History** | `App.jsx` + `index.css` + 6 separate local Git commits | `App.jsx` (`react-router ^8.5.3`) routes `/` and `/*`, `index.css` provides dark-slate layout, and 6 isolated commits track each milestone cleanly. | **MATCHES** |

---

## 3. Audited AI Failure Modes (Caught & Prevented)

| ID | Failure Mode | Root Cause | Impact | Detection | Prevention / Resolution |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **HW4-AF01** | **Deprecated Mongoose Connection Flags (`useNewUrlParser`, `useUnifiedTopology`)** | Stale Mongoose v5/v6 training patterns inject removed connection options into `mongoose.connect()`. | Causes runtime connection failure (`MongoParseError`) in modern Mongoose (`^9.13.1` / v8+). | Code contract inspection of `server/server.js`. | Used modern `await mongoose.connect(process.env.MONGODB_URI)` with zero deprecated flags and an explicit `MONGODB_URI` guard. |
| **HW4-AF02** | **In-Place Array Mutation on Undo (`history.pop()`) or `useEffect` Mirroring for `score`/`matrix`** | LLMs frequently mutate React state arrays directly or store derived totals (`score`, `matrix`) in extra `useState` + `useEffect` hooks. | Breaks React immutability/re-renders, introduces stale derived values, and violates the Slide 31/33 contracts. | Review of `SwipeState.jsx` and `FairPlayAppealPortal.jsx`. | Kept `setHistory(prev => prev.slice(0, -1))` immutable, computed `score` directly on render, and memoized `matrix` via `useMemo`. |
| **HW4-AF03** | **Timer Tab-Drift via Unsynced `setInterval(..., 1000)`** | Browsers throttle background tab timers; naive `remainingMs - 1000` decrements drift behind wall-clock deadlines. | Displays inaccurate SLA countdowns when users switch browser tabs. | Inspection of `client/src/hooks/useAppealSlaTimer.js`. | Recalculated against absolute `deadlineTimestamp - Date.now()` and added `visibilitychange` listener calling `resyncTimerWithServer()` (`GET /api/server-time`). |
| **HW4-AF04** | **Unhandled Validation Rejections on `POST /api/swipe` or Missing `.lean()`** | Omitting `try/catch` around `Swipe.create()` crashes requests on invalid Mongoose enums/required fields; omitting `.lean()` returns heavy Mongoose documents on reads. | Unhandled 500 errors on bad payloads and unnecessary hydration overhead on `GET /api/profiles`. | Live `curl` test with `{}` payload + inspection of `server/server.js`. | Verified `GET /api/profiles` uses `.lean()` and `POST /api/swipe` catches validation errors and returns HTTP `400` JSON. |
| **HW4-AF05** | **Legacy React Router v5 `<Switch>` or Broken Nested Portal Routes** | Mixing `react-router-dom` v5 `<Switch>` or omitting wildcard `path="/*"` in `App.jsx` prevents nested `<Routes>` in `FairPlayAppealPortal` from matching `/dossier/*`. | `/dossier/himass` and `/dossier/tanvuu` render blank screens. | Inspection of `client/src/App.jsx` and `FairPlayAppealPortal.jsx`. | Mounted `<Route path="/*" element={<FairPlayAppealPortal />} />` in `App.jsx` with `react-router` (`^8.5.3`) so nested dossier routes match cleanly. |
| **HW4-AF06** | **Leaking `server/.env` or Staging `node_modules/` / `dist/`** | Running `git add .` without verifying `.gitignore` rules can commit database URIs or thousands of dependency files. | Exposes environment configuration and bloats commit history. | `git add -n server/` and `git status --short` checks before every commit. | Root `.gitignore` excludes `node_modules/`, `.env`, and `dist/`; verified `server/.env` remains untracked. |
| **HW4-AF07** | **Double-Swipe Race During Exit Animation & Arrow-Key Page Scroll** | Without guarding `exitDirection` or calling `e.preventDefault()` on arrow keys and `setPointerCapture` on drag, rapid clicks/drags can double-submit a card or scroll the viewport mid-gesture. | Duplicate `POST /api/swipe` requests or jerky vertical drag-undo interactions. | Review of `SwipeListeners.jsx`, `SwipeDeck.jsx`, and `index.css`. | Guarded `swipe()`/`handleUndo()` while `exitDirection` is active, prevented default scroll on arrow keys, captured pointer on drag, and cleared timers on unmount. |

---

## 4. Verification Matrix (Homework 4)

Every check below reflects directly observed command outputs in `24520225_NguyenBaoChinh_Lab04_HW4`:

| Requirement | Verification Method | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **MongoDB Seed (`server/seed.js`)** | `cd server && node seed.js` (against local `mongod` on `127.0.0.1:27017`) | Seeds 3 profiles and exits `0` | `Seeded profiles!` (exit code `0`) | **PASS** |
| **`GET /api/profiles`** | `curl --noproxy localhost,127.0.0.1 -s http://localhost:4000/api/profiles` | JSON array of 3 seeded profiles (`Minh Anh`, `Gia Huy`, `Thao Vy`) | Returned 3 English profile documents (`Late-Night Coffee`, `Indie & Guitar`, `Cinema Lover`) with `_id`, `name`, `age`, `vibe`, `bio`, `imageUrl` | **PASS** |
| **`GET /api/server-time`** | `curl --noproxy localhost,127.0.0.1 -s http://localhost:4000/api/server-time` | JSON `{ "now": <timestamp> }` | `{"now":1796208970162}` | **PASS** |
| **`POST /api/swipe` (Valid & Invalid)** | `curl` POST with valid `LIKE`/`right` JSON vs `{}` | HTTP `201` on valid swipe; HTTP `400` on validation error | Valid returned HTTP `201` with `_id` & `timestamps`; `{}` returned HTTP `400` with `{"error":"Swipe validation failed: direction: Path \`direction\` is required., type: Path \`type\` is required., profileId: Path \`profileId\` is required."}` | **PASS** |
| **Vite Production Build (`client/`)** | `cd client && npm run build` | Clean `dist/` bundle with exit code `0` | `vite v8.4.1`: `98 modules transformed`; `dist/index.html` (`0.48 kB`), `dist/assets/index-C8UOBAVO.css` (`3.23 kB`), `dist/assets/index-D9HyguOj.js` (`264.75 kB`) built in `698ms` | **PASS** |
| **Oxlint Static Analysis (`client/`)** | `cd client && npm run lint` | `0 warnings and 0 errors` | `Found 0 warnings and 0 errors. Finished in 141ms on 8 files with 104 rules using 4 threads.` | **PASS** |
| **English UI & Seed Verification** | `rg` scan for Vietnamese diacritics + `GET /api/profiles` | Zero Vietnamese UI/seed strings remain | `NO VIETNAMESE TEXT FOUND`; `GET /api/profiles` returned `Late-Night Coffee`, `Indie & Guitar`, `Cinema Lover` | **PASS** |
| **Frontend Dev Server (`:5173`)** | `cd client && npm run dev` + `curl -I http://localhost:5173` | HTTP `200 OK` serving Vite React app | `VITE v8.4.1 ready in 934 ms` at `http://localhost:5173/`; `HTTP/1.1 200 OK` | **PASS** |


---

## 5. Sprint 2 Audit: Handcam POV 60fps Reels & Atomic Petition Counter

### 5.1. Sprint 2 Expected Specification vs. Actual Implementation

| Architectural Dimension | Expected Specification | Actual Implementation | Audit Verdict |
| :--- | :--- | :--- | :---: |
| **Schema & Atomic `$inc`** | Numeric `endorsements` (`min: 0`) + `Reel.findByIdAndUpdate(..., { $inc: { endorsements: 1 } }, { new: true, runValidators: true })` | Implemented verbatim in `server/models/Reel.js` and `server/routes/reels.js` with Express 5 `CastError`/`ValidationError` handling in `server/server.js`. | **MATCHES** |
| **60fps Snap & IntersectionObserver** | `100dvh`, `scroll-snap-type: y mandatory`, `object-fit: cover`, `IntersectionObserver({ threshold: 0.75 })` with `observer.disconnect()` | Implemented in `ReelsFeed.css` and `ReelCard.jsx`, plus live `● PLAYING` / `❚❚ PAUSED` badge and `[Reels] PLAY/PAUSE <id>` console logs. | **MATCHES** |
| **Zero-Dep UI & Accessibility** | Native CSS `@keyframes` marquee (no `react-ticker`), semantic `<button type="button">` (`≥ 44×44px`, `aria-label`, no MUI v4) | Pure CSS `@keyframes reel-marquee-scroll` with `prefers-reduced-motion`, and `48×48px` semantic buttons including **Stress Test ×10**. | **MATCHES** |
| **Sprint 2 Context & Simultaneous Clicks** | PGS ~66% viewership drop / Handcam POV telemetry context + non-blocking Endorse + 10× `Promise.all` Stress Test | Context banner in `ReelsFeed.jsx`, Handcam POV seed in `seedReels.js`, non-blocking `handleEndorse` with `Math.max`, and `handleStressTest` ×10. | **MATCHES** |

### 5.2. Sprint 2 AI Failure Modes (Caught & Prevented)

| ID | Failure Mode | Root Cause | Impact | Prevention / Resolution |
| :--- | :--- | :--- | :--- | :--- |
| **S2-AF01** | **Read-Modify-Write Race Condition / String `likes`** | Storing `likes` as `String` or doing `reel.endorsements += 1; await reel.save()` under concurrent clicks. | Lost petition votes when multiple requests read the same initial count. | Enforced numeric `endorsements` (`min: 0`) and atomic MongoDB `$inc` via `Reel.findByIdAndUpdate`. |
| **S2-AF02** | **Background Video Audio/Decode Leak on Rapid Scroll** | Missing `IntersectionObserver` pause branch or missing `observer.disconnect()` on unmount. | Multiple offscreen `<video>` elements decode simultaneously during rapid scrolling. | `threshold: 0.75` pauses offscreen videos immediately, logs `[Reels] PLAY/PAUSE <id>`, reflects `PLAYING`/`PAUSED` badge, and calls `observer.disconnect()`. |
| **S2-AF03** | **Out-of-Order Network Response Regressing UI Counter** | Rapid simultaneous clicks resolve out of order and overwrite newer state with an older response (`setReels(prev => ... updatedReel)`). | Petition counter visibly flickers backward on rapid clicks even though DB incremented atomically. | Applied monotonic merge `Math.max(item.endorsements, updatedReel.endorsements)` in both `handleEndorse` and `handleStressTest`. |
| **S2-AF04** | **Heavy Legacy UI Dependencies (`react-ticker`, MUI v4)** | Pulling legacy ticker/UI libraries into React 19 + Vite 8. | Peer-dependency conflicts and bundle bloat. | Used pure CSS `@keyframes reel-marquee-scroll` and semantic `48×48px` HTML buttons with `aria-label`. |

### 5.3. Sprint 2 Verification Matrix

| Requirement | Verification Method | Observed Result | Status |
| :--- | :--- | :--- | :---: |
| **Frontend Build (`client/`)** | `cd client && npm run build` | `vite v8.4.1`: `101 modules transformed`; `dist/index.html` (`0.48 kB`), `dist/assets/index-BK3eUZFB.css` (`7.10 kB`), `dist/assets/index--3dZBDf9.js` (`270.20 kB`) built in `641ms` | **PASS** |
| **Frontend Lint (`client/`)** | `cd client && npm run lint` | `oxlint`: `Found 0 warnings and 0 errors. Finished in 86ms on 10 files with 104 rules using 4 threads.` | **PASS** |
| **Database Seed (`server/`)** | `cd server && npm run seed` | `Seeded reels successfully!` (3 Handcam POV 60fps reels in `lab05_reels_db`: `12`, `19`, `27`) | **PASS** |
| **10× Concurrent `$inc` Check** | `Promise.all` 10× `Reel.findByIdAndUpdate(..., { $inc: { endorsements: 1 } }, { new: true, runValidators: true })` | `Dual Handcam POV 60fps — KRAFTON Ban Telemetry & Petition \| Before: 27 \| After: 37` (re-seeded cleanly afterward) | **PASS** |
