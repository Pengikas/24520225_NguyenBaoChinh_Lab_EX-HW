# Project Governance & Workflow Protocols — Homework 4 (`project-rules.md`)

> **MANDATORY ENGINEERING GOVERNANCE CONTRACT — LAB 04 HOMEWORK 4**
> This document defines the development workflow, atomic Git commit rules, verification gates, code-contract immutability standards, and Git safety protocols for **Homework 4: Full-Stack SwipeDeck & FairPlay Appeal Portal** (`24520225_NguyenBaoChinh_Lab04_HW4`).
>
> Companion Homework 4 Documents:
> - [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
> - [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)

---

## 1. Strict 4-Stage Contract-First Loop

Every backend endpoint, interactive gesture module, countdown hook, and multi-route dossier view in Homework 4 follows the **Strict 4-Stage Contract-First Loop**:

```text
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   [1] CONTRACT   │ ──► │  [2] FAIL TEST   │ ──► │  [3] IMPLEMENT   │ ──► │   [4] REFACTOR   │
│  Lock Slide 31,  │     │  Validate env,   │     │  Write verbatim  │     │  Verify API/SPA  │
│  32 & 33 specs   │     │  400s & build    │     │  contract modules│     │  & finalize docs │
└──────────────────┘     └──────────────────┘     └──────────────────┘     └──────────────────┘
```

1. **`[1] Contract` — Lock Immutable Code Contracts (Slides 31, 32, 33)**:
   - **Slide 32 (`server/server.js`)**:
     1. `// 1. Environment Variable Security Guard` (`if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');`)
     2. `// 2. Modern Connection Syntax (Zero Deprecated Flags in Mongoose 8)` (`await mongoose.connect(process.env.MONGODB_URI);`)
     3. `// 3. Async/Await GET Endpoint (Optimized read via .lean())` (`Profile.find().lean()`)
     4. `// 4. Async/Await POST Endpoint with Try/Catch Block` (`Swipe.create(req.body)` returning `201`, catching errors with `400`)
     - Plus `GET /api/server-time` returning `{ now: Date.now() }` for SLA resync.
   - **Slide 31 (`client/src/components/SwipeState.jsx`, `SwipeListeners.jsx`, `SwipeDeck.jsx`)**:
     - `useSwipeState()`: LIFO Undo stack (`setHistory(prev => prev.slice(0, -1))`) and derived `score` (`+10` for `LIKE`, `-5` otherwise) recalculated cleanly on render.
     - `SwipeListeners`: Keyboard mapping (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `Backspace`) and pointer gesture threshold (`dx > 50` -> `'right'`, `dx < -50` -> `'left'`).
     - `SwipeDeck`: `AbortController` fetch cleanup, derived `remainingCards`, optimistic history append + `POST /api/swipe`.
   - **Slide 33 (`client/src/hooks/useAppealSlaTimer.js`, `client/src/components/FairPlayAppealPortal.jsx`)**:
     - `useAppealSlaTimer(deadlineTimestamp)`: Page Visibility API `visibilitychange` resync against `GET /api/server-time` (`resyncTimerWithServer`) to eliminate background tab-drift.
     - `FairPlayAppealPortal`: Declarative `<Routes>` for `/dossier/himass` & `/dossier/tanvuu` and `useMemo` disproportionality matrix (`ratio`, `excessMonths`, `verdict`).
2. **`[2] Fail Test` — Guard Secrets, Schema Validation & Build Baselines**:
   - Ensure `.gitignore` excludes `node_modules/`, `.env`, and `dist/` while `.env.example` documents required env vars.
   - Confirm `POST /api/swipe` rejects malformed payloads (`{}`) with HTTP `400` and Mongoose validation error.
3. **`[3] Implement` — Build Backend, SwipeDeck, Portal & Router Integration**:
   - Preserve all 6 contract files (`server.js`, `SwipeState.jsx`, `SwipeListeners.jsx`, `SwipeDeck.jsx`, `useAppealSlaTimer.js`, `FairPlayAppealPortal.jsx`) 100% character-for-character verbatim, wired via `client/src/App.jsx` and `client/src/index.css`.
4. **`[4] Refactor` — Live Verification & Governance Documentation**:
   - Verify MongoDB seed, live Express API (`:4000`), `vite build`, `oxlint`, and Vite dev server (`:5173`), then document everything in `project-rules.md`, `TASK_DECOMPOSITION.md`, and `AI_FAILURE_AUDIT.md`.

---

## 2. Atomic Git Commits

All milestones in Homework 4 are recorded as isolated, atomic Conventional Commits on local `master`:

```bash
5ebd3cf init: scaffold HW4 repository and governance docs
108de92 feat(backend): implement Express + Mongoose 8 server contract (Slide 32)
3e2dcef feat(swipe): implement SwipeState, SwipeListeners, and SwipeDeck contract (Slide 31)
37efff5 feat(portal): implement FairPlayAppealPortal and useAppealSlaTimer contract (Slide 33)
9ee5222 feat(app): integrate React Router v7 navigation and layout styles
b3d8b62 docs: finalize project-rules, TASK_DECOMPOSITION, and AI_FAILURE_AUDIT
7e69c26 feat(seed): translate seeded profiles to English
d47d134 feat(swipe): add 4-way swipe animations (like, pass, up, undo) and English UI
<HEAD>  docs: update governance docs with 4-way swipe animations and English UI
```

### Commit Discipline Rules
- **One Isolated Scope Per Commit**: Repository init (`5ebd3cf`), Backend Slide 32 (`108de92`), SwipeDeck Slide 31 (`3e2dcef`), FairPlayAppealPortal Slide 33 (`37efff5`), App Router integration (`9ee5222`), initial Governance Docs (`b3d8b62`), English Seed (`7e69c26`), 4-Way Swipe Animations & English UI (`d47d134`), and final Governance Docs update (Commit #9).
- **Additive-Only Evolution**: Preserve all existing project files without deleting prior files when adding new interactive animations and localization updates.
- **Never Commit Secrets or Build Artifacts**: `.env`, `server/.env`, `node_modules/`, and `dist/` remain excluded via `.gitignore`; only `.env.example` is tracked.
- **No History Rewriting**: Never execute `git commit --amend`, `git reset --hard`, or `git rebase` on committed history.
- **No Force Pushing**: Never execute `git push --force`.

---

## 3. Mandatory Verification Gates

All verification gates below must pass in Homework 4:

1. **Code Contract & Additive Animation Gate**:
   - `server/server.js`, `client/src/components/SwipeState.jsx`, `client/src/hooks/useAppealSlaTimer.js`, and `client/src/components/FairPlayAppealPortal.jsx` preserve their Slide 31/32/33 contracts verbatim, while `SwipeListeners.jsx`, `SwipeDeck.jsx`, and `index.css` extend the gesture contract cleanly with 4-way swipe animations (`Right = Like`, `Left = Pass`, `Up = Up`, `Down / Backspace = Undo`) and full English UI.
2. **Backend & MongoDB Gate (`server/server.js`)**:
   - `MONGODB_URI` guard throws on missing config; Mongoose connects without deprecated flags (`useNewUrlParser` / `useUnifiedTopology`).
   - `GET /api/profiles` uses `.lean()` and returns the 3 English-seeded profiles (`Minh Anh`, `Gia Huy`, `Thao Vy`).
   - `POST /api/swipe` validates via `Swipe` schema inside `try/catch` (`201` valid, `400` invalid).
   - `GET /api/server-time` returns `{ now }`.
3. **React Derived State & Visibility SLA Timer Gate**:
   - `score`, `remainingCards`, `currentCard`, and `matrix` are derived cleanly during render (`useMemo` for `matrix`) without redundant `useState` + `useEffect` mirroring.
   - `useAppealSlaTimer` uses `visibilitychange` + `/api/server-time` resync to avoid tab throttling drift.
4. **Static Analysis & Production Build Gate (`client/`)**:
   - `npm run lint` (`oxlint`) exits with `0` (`0 warnings and 0 errors`).
   - `npm run build` (`vite build`) exits with `0` and produces `dist/`.
5. **Credential & Tree Hygiene Gate**:
   - `server/.env` is never tracked in Git (`git status --short` clean after Commit #6).

---

## 4. Git Safety Protocol

Before executing any Git operation, inspect repository state:

```bash
git status --short
git branch --show-current
git log --graph --oneline --decorate
```

Never execute destructive Git commands (`git reset --hard`, `git clean -fd`, `git checkout -- .`) or stage `.env` credential files.


---

## 5. Sprint 2 Governance Rules: Handcam POV 60fps Reels & Atomic Petition Counter

### 5.1. Non-Deletion & Symbol Immutability Rule
- **NEVER delete or rename** any existing files, routes, variables, props, or components from Lab 4, Exercise 0.1, 0.2, Sprint 1, Exercise 1.1, or Exercise 1.2 (`AppProvider`, `ThemeToggle`, `EvidenceGrid`, `ReelCard`, `ReelsFeed`, `Reel`, `/api/v2/reels/:id/endorse`, `videoRef`, `containerRef`, `endorsements`).
- Preserve all Lab 4 backend endpoints (`/api/profiles`, `/api/swipe`, `/api/server-time`) and frontend routes (`/`, `/dossier/himass`, `/dossier/tanvuu`) alongside `/reels`.

### 5.2. Mandatory Sprint 2 Technical & Verification Criteria
1. **Viewport & Zero-Dep UI Gate**:
   - `.reels-viewport` and `.reel-card` enforce `100dvh` with `scroll-snap-type: y mandatory` and `object-fit: cover`.
   - Marquee uses pure CSS `@keyframes`; controls use semantic `<button type="button">` with `aria-label` and `min-width: 48px; min-height: 48px` (`≥ 44×44px`).
2. **Verification Metric #1 — Auto-Pause on Rapid Scrolling**:
   - `ReelCard.jsx` uses `IntersectionObserver({ threshold: 0.75 })` with `videoRef.current?.play().catch(() => {})` / `videoRef.current?.pause()` and `observer.disconnect()`.
   - Each card renders a live `● PLAYING` / `❚❚ PAUSED` status badge and logs `[Reels] PLAY <reel._id>` / `[Reels] PAUSE <reel._id>` to Console so background pause behavior is immediately auditable during rapid scroll.
3. **Verification Metric #2 — Atomic Petition Counter on Simultaneous Clicks**:
   - `PATCH /api/v2/reels/:id/endorse` executes `Reel.findByIdAndUpdate(req.params.id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`.
   - `ReelCard.jsx` does not block rapid consecutive clicks on the Endorse button, `ReelsFeed.jsx` updates counts monotonically via `Math.max(item.endorsements, updatedReel.endorsements)`, and the **Stress Test ×10** button (`aria-label="Stress test 10 simultaneous endorsements"`) fires 10 parallel `PATCH` calls via `Promise.all` and displays `Before: X → After: X + 10 (Atomic OK)`.
4. **Build, Lint & Seed Gate**:
   - `cd client && npm run build` (`0` errors), `cd client && npm run lint` (`0 warnings and 0 errors`), and `cd server && npm run seed` (`Seeded reels successfully!`) must all pass before committing.
