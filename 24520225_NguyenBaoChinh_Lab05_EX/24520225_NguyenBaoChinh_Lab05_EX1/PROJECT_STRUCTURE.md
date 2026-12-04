# Project Structure & Architecture — Homework 4: SwipeDeck & FairPlay Appeal Portal

## 1. Project Overview

This repository (`24520225_NguyenBaoChinh_Lab04_HW4`) implements **Homework 4: Full-Stack SwipeDeck & FairPlay Appeal Portal** for Lab 04 of Web Application Development (MSIS207 / UIT).

The application combines an Express + MongoDB/Mongoose REST backend with a React 19 + React Router v7 single-page frontend featuring:
1. **Express + Mongoose REST Backend (`server/server.js`, Slide 32)**: Enforces a `MONGODB_URI` guard, modern flag-free `mongoose.connect()`, optimized `.lean()` profile reads (`GET /api/profiles`), schema-validated swipe persistence inside `try/catch` (`POST /api/swipe`), and server-clock synchronization (`GET /api/server-time`).
2. **Interactive 4-Way Swipe Match Deck (`SwipeState.jsx`, `SwipeListeners.jsx`, `SwipeDeck.jsx`, Slide 31)**: Implements an immutable LIFO undo stack, render-derived asymmetric scoring (`+10` for `LIKE`, `-5` for `PASS`), `AbortController` profile fetching, stacked next-card preview, English UI, and smooth 4-way drag/keyboard animations (**Right = Like**, **Left = Pass**, **Up = Up**, **Down / Backspace = Undo**).
3. **FairPlay Appeal Portal & Tab-Drift-Resistant SLA Timer (`useAppealSlaTimer.js`, `FairPlayAppealPortal.jsx`, Slide 33)**: Routes `/dossier/himass` and `/dossier/tanvuu` with `useMemo` disproportionality matrix computation (`ratio`, `excessMonths`, `verdict`) and Page Visibility API (`visibilitychange`) resync against `GET /api/server-time`.

Companion Homework 4 Governance Documents:
- [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)
- [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
- [`project-rules.md`](./project-rules.md)

---

## 2. Technology Stack

Inspected directly from [`server/package.json`](./server/package.json) and [`client/package.json`](./client/package.json):

| Tier / Category | Package / Runtime | Version | Architectural Role |
| :--- | :--- | :--- | :--- |
| **Database** | MongoDB (`mongod`) | `v9.0.8` | Local document store on `127.0.0.1:27017` (`lab04_hw4_db`) |
| **Backend Framework** | `express` | `^5.3.0` | ESM HTTP API server (`http://localhost:4000`) |
| **ODM** | `mongoose` | `^9.13.1` | `Profile` & `Swipe` schemas, `.lean()` queries, and schema validation |
| **Backend Middleware / Config** | `cors`, `dotenv` | `^2.8.6`, `^18.0.10` | CORS origin restriction (`http://localhost:5173`) and `.env` loading |
| **Frontend UI Library** | `react`, `react-dom` | `^19.3.1` | React 19 `createRoot`, `StrictMode`, `useState`, `useEffect`, `useRef`, `useMemo` |
| **Client Router** | `react-router` | `^8.5.3` | v7-compatible declarative `<BrowserRouter>`, `<Routes>`, `<Route>`, `<NavLink>` |
| **Bundler & Dev Server** | `vite`, `@vitejs/plugin-react` | `^8.4.0`, `^6.3.0` | ESM dev server (`http://localhost:5173`) and production build (`client/dist/`) |
| **Static Linter** | `oxlint` | `^1.94.0` | Static analysis across client JS/JSX files (`npm run lint`) |
| **Type Definitions** | `@types/react`, `@types/react-dom` | `^19.3.0` | Editor/IDE React 19 type support |

---

## 3. Actual Directory Tree (`24520225_NguyenBaoChinh_Lab04_HW4`)

> Note: `node_modules/`, `.env` (`server/.env`), and `client/dist/` are excluded from Git tracking via [`.gitignore`](./.gitignore).

```text
24520225_NguyenBaoChinh_Lab04_HW4/
├── .env.example                                  # Environment variable template (PORT, MONGODB_URI, CLIENT_ORIGIN)
├── .gitignore                                    # Excludes node_modules/, .env, dist/
├── AI_FAILURE_AUDIT.md                           # AI failure audit & verification matrix
├── PROJECT_STRUCTURE.md                          # Architecture, directory tree, API, routing & module reference
├── TASK_DECOMPOSITION.md                         # Contract-First milestone & commit roadmap
├── project-rules.md                              # Engineering governance, Code Contract & verification gates
├── server/
│   ├── .env                                      # Local runtime environment variables (untracked by Git)
│   ├── package.json                              # Backend ESM manifest ("type": "module") & dependencies
│   ├── package-lock.json                         # Locked backend dependency tree
│   ├── seed.js                                   # Idempotent English profile seeder for MongoDB
│   ├── server.js                                 # Express + Mongoose 8+ REST API (Slide 32 contract)
│   └── models/
│       ├── Profile.js                            # Profile schema (name, age, vibe, bio, imageUrl)
│       └── Swipe.js                              # Swipe schema (profileId, type, direction, timestamps)
└── client/
    ├── .oxlintrc.json                            # Oxlint static analysis configuration
    ├── index.html                                # Document shell ("Swipe Deck & FairPlay Appeal Portal")
    ├── package.json                              # Frontend dependencies & scripts (dev, build, lint, preview)
    ├── package-lock.json                         # Locked frontend dependency tree
    ├── vite.config.js                            # Vite + @vitejs/plugin-react configuration
    └── src/
        ├── main.jsx                              # React 19 createRoot entrypoint mounting <App /> in <StrictMode>
        ├── App.jsx                               # Top-level <BrowserRouter>, <NavLink> header, and <Routes>
        ├── index.css                             # Dark-slate layout, 4-way swipe animations, badges & portal styles
        ├── hooks/
        │   └── useAppealSlaTimer.js              # SLA countdown hook with visibilitychange + /api/server-time resync
        └── components/
            ├── SwipeState.jsx                    # LIFO undo stack & derived asymmetric score hook (Slide 31)
            ├── SwipeListeners.jsx                # 4-way keyboard + pointer capture drag/gesture mapper
            ├── SwipeDeck.jsx                     # Profile deck, stacked preview, 4-way exit/undo animations & API sync
            └── FairPlayAppealPortal.jsx          # Multi-route dossier portal (/dossier/himass, /dossier/tanvuu)
```

---

## 4. Full-Stack Architecture & Interaction Flow

```mermaid
sequenceDiagram
    participant User as User / Browser
    participant Deck as SwipeDeck.jsx & SwipeListeners.jsx
    participant Portal as FairPlayAppealPortal.jsx & useAppealSlaTimer.js
    participant API as server/server.js (:4000)
    participant DB as MongoDB (:27017)

    User->>Deck: Open /
    Deck->>API: GET /api/profiles (with AbortController)
    API->>DB: Profile.find().lean()
    DB-->>API: 3 English profile documents
    API-->>Deck: 200 OK JSON array

    User->>Deck: Drag card or press Arrow (Right/Left/Up)
    Deck-->>User: Play directional stamp badge & 280ms exit animation
    Deck->>Deck: Append action to LIFO history & recompute score (+10 / -5)
    Deck->>API: POST /api/swipe { profileId, type, direction }
    API->>DB: Swipe.create(req.body)
    DB-->>API: Saved swipe document
    API-->>Deck: 201 Created (or 400 validation error)

    User->>Deck: Swipe Down / Press ArrowDown or Backspace / Click Undo
    Deck->>Deck: undoLastSwipe() -> slice(0, -1) & play cardUndoIn (340ms)

    User->>Portal: Navigate to /dossier/himass or /dossier/tanvuu
    Portal->>Portal: useMemo(() => computeMatrix(dossierData))
    User->>Portal: Switch browser tab back (visibilitychange === 'visible')
    Portal->>API: GET /api/server-time
    API-->>Portal: 200 OK { now } -> resync SLA countdown
```

---

## 5. Routes, API Endpoints, Schemas & Module Reference

### 5.1. Frontend Routes (`client/src/App.jsx` & `FairPlayAppealPortal.jsx`)

| Path | Component | Behavior |
| :--- | :--- | :--- |
| `/` | `SwipeDeck` | Fetches profiles, renders stacked card stage with 4-way swipe animations (`Right = Like`, `Left = Pass`, `Up = Up`, `Down / Backspace = Undo`), live metrics (`Score`, `Swiped`, `Remaining`), and `POST /api/swipe` persistence. |
| `/dossier/himass` | `FairPlayAppealPortal` -> `DossierView` (`Himass`) | Renders CERBERUS Esports dossier (`12` vs `3` months -> `4x`, `+9 months`, `DISPROPORTIONATE`) and 48h SLA countdown. |
| `/dossier/tanvuu` | `FairPlayAppealPortal` -> `DossierView` (`TanVuu`) | Renders All Gamers Global dossier (`6` vs `3` months -> `2x`, `+3 months`, `DISPROPORTIONATE`) and 24h SLA countdown. |

### 5.2. Backend Endpoints & Mongoose Schemas (`server/`)

| Endpoint / Model | File | Contract & Behavior |
| :--- | :--- | :--- |
| `GET /api/profiles` | [`server/server.js`](./server/server.js) | Executes `await Profile.find().lean()` and returns JSON array of profiles. |
| `POST /api/swipe` | [`server/server.js`](./server/server.js) | Calls `await Swipe.create(req.body)` inside `try/catch`; returns HTTP `201` on success or HTTP `400` `{ error }` on validation failure. |
| `GET /api/server-time` | [`server/server.js`](./server/server.js) | Returns `{ now: Date.now() }` for Page Visibility SLA countdown resynchronization. |
| `Profile` | [`server/models/Profile.js`](./server/models/Profile.js) | Required fields: `name` (`String`), `age` (`Number`), `vibe` (`String`), `bio` (`String`), `imageUrl` (`String`). |
| `Swipe` | [`server/models/Swipe.js`](./server/models/Swipe.js) | Required fields: `profileId` (`ObjectId` ref `'Profile'`), `type` (`'LIKE' \| 'PASS'`), `direction` (`'left' \| 'right' \| 'up'`), with `{ timestamps: true }`. |

### 5.3. Complete Module Inventory

| File | Responsibility |
| :--- | :--- |
| [`server/seed.js`](./server/seed.js) | Clears `Profile` collection and seeds 3 English profiles (`Minh Anh`, `Gia Huy`, `Thao Vy`). |
| [`server/server.js`](./server/server.js) | Express + Mongoose 8+ server enforcing the 4-block Slide 32 contract and `/api/server-time`. |
| [`client/index.html`](./client/index.html) | Vite HTML shell setting document title `Swipe Deck & FairPlay Appeal Portal` and mounting `/src/main.jsx`. |
| [`client/src/main.jsx`](./client/src/main.jsx) | Mounts `<App />` inside React 19 `<StrictMode>` and imports `index.css`. |
| [`client/src/App.jsx`](./client/src/App.jsx) | Top navigation bar (`<NavLink>`) and `<BrowserRouter>` routing `/` to `SwipeDeck` and `/*` to `FairPlayAppealPortal`. |
| [`client/src/components/SwipeState.jsx`](./client/src/components/SwipeState.jsx) | Exports `useSwipeState()` managing immutable LIFO `history` stack and render-derived `score`. |
| [`client/src/components/SwipeListeners.jsx`](./client/src/components/SwipeListeners.jsx) | Maps keyboard (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`, `Backspace`) and pointer capture gestures (4-way `50px` threshold + live `onDragChange`). |
| [`client/src/components/SwipeDeck.jsx`](./client/src/components/SwipeDeck.jsx) | Orchestrates profile loading, 4-way exit/undo animations, directional badges, stacked card preview, and `/api/swipe` sync. |
| [`client/src/hooks/useAppealSlaTimer.js`](./client/src/hooks/useAppealSlaTimer.js) | High-precision countdown hook resyncing on `visibilitychange` via `/api/server-time`. |
| [`client/src/components/FairPlayAppealPortal.jsx`](./client/src/components/FairPlayAppealPortal.jsx) | Multi-route dossier view computing `computeMatrix` with `useMemo` and rendering live SLA countdowns. |
| [`client/src/index.css`](./client/src/index.css) | Dark-slate styling, stacked card stage transitions, directional badge themes, `cardUndoIn` keyframes, and dossier layout. |


---

## 6. Sprint 2: Handcam POV 60fps Reels & Atomic Petition Counter (Lab 5 Exercise 1.1 & 1.2)

Building on the Lab 4 HW4 monorepo (`24520225_NguyenBaoChinh_Lab05_EX1`, database `lab05_reels_db`), **Sprint 2** adds vertical **Handcam POV 60fps** evidence reels and an **Atomic Petition Counter** (`#JusticeForHimassTanVuu` context: post-ban PGS viewership dropped ~66%, driving community demand for full Handcam POV telemetry verification):

### 6.1. Sprint 2 Added Modules & Routes

| File / Route | Layer | Responsibility |
| :--- | :--- | :--- |
| [`server/models/Reel.js`](./server/models/Reel.js) | Backend Model | Mongoose `Reel` schema (`title`, `player`, `description`, `audioTrack`, `videoUrl`, numeric `endorsements: { type: Number, default: 0, min: 0 }`, `{ timestamps: true }`). |
| [`server/routes/reels.js`](./server/routes/reels.js) | Backend Router | `GET /api/v2/reels` (`.lean()`), `POST /api/v2/reels` (`201`), and `PATCH /api/v2/reels/:id/endorse` using atomic `Reel.findByIdAndUpdate(req.params.id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`. |
| [`server/seedReels.js`](./server/seedReels.js) | Backend Seed | Seeds 3 Handcam POV 60fps & telemetry verification reels (`Himass`, `TanVuu`, `Himass & TanVuu`) via `npm run seed` (`node seedReels.js`). |
| [`server/server.js`](./server/server.js) | Backend Entry | Preserves all Lab 4 endpoints (`/api/profiles`, `/api/swipe`, `/api/server-time`), mounts `reelsRouter`, and adds Express 5 centralized error handling (`CastError` / `ValidationError`). |
| [`client/src/components/ReelCard.jsx`](./client/src/components/ReelCard.jsx) | Frontend UI | `IntersectionObserver({ threshold: 0.75 })` auto-play/auto-pause with `observer.disconnect()`, visual `PLAYING`/`PAUSED` badge, console logs (`[Reels] PLAY <id>` / `[Reels] PAUSE <id>`), native CSS marquee, non-blocking Endorse button, and **Stress Test ×10** button (`≥ 44×44px`). |
| [`client/src/components/ReelsFeed.jsx`](./client/src/components/ReelsFeed.jsx) | Frontend Feed | Sprint 2 context banner (`~66%` PGS viewership drop & Handcam POV telemetry verification), `GET /api/v2/reels` loader, monotonic `Math.max` endorsement updates, and `Promise.all` 10× concurrent stress-test handler. |
| [`client/src/components/ReelsFeed.css`](./client/src/components/ReelsFeed.css) | Frontend CSS | `100dvh` viewport with `scroll-snap-type: y mandatory`, `object-fit: cover`, native `@keyframes reel-marquee-scroll`, `prefers-reduced-motion`, and `48×48px` semantic action buttons. |
| `/reels` in [`client/src/App.jsx`](./client/src/App.jsx) | Client Route | Wires `ReelsFeed` into top `<NavLink>` bar while preserving `/`, `/dossier/himass`, and `/dossier/tanvuu`. |

### 6.2. Sprint 2 Verification Metrics
1. **Auto-Pause on Rapid Scrolling**: `IntersectionObserver({ threshold: 0.75 })` pauses offscreen videos immediately and logs `[Reels] PLAY <reel._id>` / `[Reels] PAUSE <reel._id>` alongside the live `● PLAYING` / `❚❚ PAUSED` badge so only the active viewport reel plays.
2. **Atomic Petition Counter on Simultaneous Clicks**: Clicking **Endorse** fires `PATCH /api/v2/reels/:id/endorse` without double-click locks and merges responses monotonically (`Math.max`); clicking **Stress Test ×10** fires 10 parallel `PATCH` requests via `Promise.all` and renders `Before: X → After: X + 10 (Atomic OK)`.
