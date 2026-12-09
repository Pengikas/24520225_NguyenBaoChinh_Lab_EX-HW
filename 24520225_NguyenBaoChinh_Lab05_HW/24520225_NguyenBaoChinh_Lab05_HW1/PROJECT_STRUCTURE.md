# Project Structure & Architecture — Lab 05 Homework 1 (`#JusticeForHimassTanVuu`)

## 1. Project Overview

This repository (`24520225_NguyenBaoChinh_Lab05_HW1`) implements **Lab 05 — Homework 1: `#JusticeForHimassTanVuu` Telemetry Reels Platform** for Web Application Development (MSIS207 / UIT).

The platform is a full-stack MERN-adjacent evidence archive and idempotent community appeal petition built around the **September 23, 2026** provisional competitive PUBG ruling involving **Himass** and **TanVuu**. It pairs an **Express 5 + Mongoose 8 + MongoDB** backend with a **React 19 + Vite 8** `100dvh` vertical scroll-snap reels client:

1. **Idempotent Atomic Petition Engine (`server/`)**: Enforces one endorsement per `(reelId, voterHash)` pair at the database layer via a compound unique index on `AppealSignature` (`{ reelId: 1, voterHash: 1 }`), translating MongoDB `E11000` duplicate-key exceptions into **HTTP 409 Conflict** via Express 5 native async error forwarding before any `$inc` mutation occurs.
2. **60fps Handcam POV Reels Client (`client/`)**: Renders a full-viewport `100dvh` vertical `scroll-snap` feed with `IntersectionObserver`-driven muted autoplay (`threshold: 0.75`), guarded `video.play().catch()` handling, a **Pure CSS `@keyframes` Recoil Telemetry HUD** (respecting `prefers-reduced-motion`), **Zero-Effect `useMemo` Derived Filtering**, `AbortController` data fetching, a **Sept 23, 2026 Case Timeline Modal**, and **WCAG 2.2 AA** accessible controls.
3. **Self-Contained 60fps MP4 Telemetry Clips (`client/public/videos/`)**: Serves four locally generated `1280x720` H.264 `60fps` MP4 clips (`evd-him-001.mp4`, `evd-tvu-002.mp4`, `evd-him-003.mp4`, `evd-tvu-004.mp4`) simulating scope reticle micro-corrections, overhead handcam downward pull, and live recoil telemetry waveforms.

Companion documents:
- For governance, verification gates, and Git safety protocols, see [`project-rules.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/project-rules.md).
- For the milestone roadmap (`G0`–`G6`) and 4-Stage Contract-First breakdown, see [`TASK_DECOMPOSITION.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/TASK_DECOMPOSITION.md).
- For root-cause failure analysis and verified test results, see [`AI_FAILURE_AUDIT.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/AI_FAILURE_AUDIT.md).

---

## 2. Technology Stack

| Layer | Package / Tool | Version (Verified) | Purpose |
| :--- | :--- | :--- | :--- |
| **Runtime** | Node.js / npm | `v24.18.0` / `11.16.0` | Native ES modules (`"type": "module"`), `node --watch`, built-in `node --test` runner |
| **Database** | MongoDB + `mongoose` | Local `mongod` (`:27017`) / `^8.24.13` | Document schemas, compound unique index `{ reelId: 1, voterHash: 1 }`, atomic `$inc` |
| **Backend API** | `express`, `cors`, `dotenv` | `^5.3.0`, `^2.8.6`, `^18.0.10` | Express 5 native async error forwarding, REST `/api/v2/*` endpoints, CORS & env config |
| **API Testing** | `supertest` + `node:test` | `^7.3.2` + Node built-in | Integration testing for atomic `$inc` (`200`) and `E11000` duplicate rejection (`409`) |
| **Frontend UI** | `react`, `react-dom` | `^19.3.1` | Functional components, `useMemo` derived filtering, `useRef` + `IntersectionObserver` |
| **Bundler & Proxy** | `vite`, `@vitejs/plugin-react` | `^8.4.0` (`v8.4.2`), `^6.3.0` | HMR dev server (`:5173`), `/api` proxy → `:4000`, production bundle (`client/dist/`) |
| **Static Linter** | `oxlint` | `^1.94.0` | Fast static lint across `client/` (`0 warnings, 0 errors`) |

---

## 3. Directory Tree

The tree below reflects the exact verified structure of `24520225_NguyenBaoChinh_Lab05_HW1` (excluding `node_modules/`, `.git/`, and `client/dist/`):

```text
24520225_NguyenBaoChinh_Lab05_HW1/
├── .env.example                             # Root environment variable template (PORT, MONGODB_URI, CLIENT_ORIGIN)
├── .gitignore                               # Ignores node_modules/, dist/, client/dist/, .env, server/.env, *.log
├── AI_FAILURE_AUDIT.md                      # Technical failure mode audit (AF-01..AF-07) and verification matrix
├── PROJECT_STRUCTURE.md                     # Architecture, directory tree, data flow, and module catalog
├── README.md                                # Quickstart demo guide and Code Contract Reference (Part 2, Slide 30)
├── TASK_DECOMPOSITION.md                    # Contract-First milestone roadmap (G0–G6)
├── project-rules.md                         # Mandatory engineering governance, 7 gates & Git safety rules
├── server/
│   ├── .env                                 # Local untracked runtime env (PORT=4000, MONGODB_URI, CLIENT_ORIGIN)
│   ├── package.json                         # Express 5 ES module manifest (start, dev, seed, test)
│   ├── package-lock.json                    # Deterministic backend dependency lockfile
│   ├── src/
│   │   ├── app.js                           # Express 5 app factory (CORS, JSON parser, /api/health, /api/v2, errorHandler)
│   │   ├── index.js                         # Server bootstrap: connects DB, syncs indexes, listens on :4000
│   │   ├── seed.js                          # Idempotent upsert seed script ($set metadata, $setOnInsert endorseCount)
│   │   ├── config/
│   │   │   └── db.js                        # Mongoose connectDB() helper reading MONGODB_URI
│   │   ├── data/
│   │   │   └── caseData.js                  # CASE_TIMELINE (Sept 23, 2026) & SEED_REELS (4 telemetry clips)
│   │   ├── middleware/
│   │   │   └── errorHandler.js              # Maps Mongo E11000 -> 409, CastError -> 400, ValidationError -> 400
│   │   ├── models/
│   │   │   ├── AppealSignature.js           # AppealSignature schema + unique index { reelId: 1, voterHash: 1 }
│   │   │   └── Reel.js                      # Reel schema + embedded telemetrySchema (fps, verticalRecoilDeg, syncOffsetMs)
│   │   └── routes/
│   │       └── reels.js                     # GET /reels, GET /case-timeline, PATCH /reels/:id/endorse
│   └── tests/
│       └── endorse.test.js                  # Supertest + node:test verifying 200 ($inc) -> 409 (E11000)
└── client/
    ├── .oxlintrc.json                       # Oxlint configuration
    ├── index.html                           # Vite HTML5 entrypoint
    ├── package.json                         # React 19 + Vite 8 manifest (dev, build, lint, preview)
    ├── package-lock.json                    # Deterministic frontend dependency lockfile
    ├── vite.config.js                       # Vite dev server (:5173) + /api proxy to http://localhost:4000
    ├── public/
    │   ├── favicon.svg                      # App icon
    │   ├── icons.svg                        # Template icon sprite
    │   └── videos/
    │       ├── evd-him-001.mp4              # Himass Erangel Pochinki 6x Beryl 60fps telemetry clip (634 KB)
    │       ├── evd-tvu-002.mp4              # TanVuu Miramar Pecado AUG 4x 60fps telemetry clip (635 KB)
    │       ├── evd-him-003.mp4              # Himass Nations Cup Taego Bridge M416 60fps clip (636 KB)
    │       └── evd-tvu-004.mp4              # TanVuu Handcam Audit Lab Beryl 60fps clip (629 KB)
    └── src/
        ├── App.jsx                          # Root UI: Zero-Effect useMemo filtering, status banner, feed & modal
        ├── App.css                          # Default Vite template stylesheet (global UI styles live in index.css)
        ├── index.css                        # 100dvh scroll-snap, Recoil HUD, Pure CSS marquee, WCAG 2.2 AA focus
        ├── main.jsx                         # React 19 createRoot + StrictMode entrypoint importing index.css
        ├── hooks/
        │   └── useReelsFeed.js              # AbortController fetch, localStorage voterHash, PATCH endorse handler
        └── components/
            ├── CaseTimelineModal.jsx        # Accessible modal dialog displaying Sept 23, 2026 case timeline
            ├── FilterHeader.jsx             # Fixed filter bar (<button> + aria-pressed) for player & stage
            ├── RecoilTelemetryHUD.jsx       # Telemetry metrics grid + Pure CSS @keyframes marquee overlay
            ├── ReelCard.jsx                 # 100dvh slide with IntersectionObserver autoplay + action rail
            └── ReelsFeed.jsx                # Vertical snap container with stable _id keys & empty-state reset
```

---

## 4. Backend Architecture (`server/`)

1. **Database Connection & Index Sync ([`server/src/config/db.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/config/db.js), [`server/src/index.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/index.js))**:
   - `connectDB()` connects Mongoose 8 to `process.env.MONGODB_URI` (`mongodb://127.0.0.1:27017/justice_himass_tanvuu`).
   - Both `seed.js` and `index.js` execute `Reel.syncIndexes()` and `AppealSignature.syncIndexes()` at startup to guarantee the compound unique index exists in MongoDB.
2. **Data Models ([`server/src/models/Reel.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/models/Reel.js), [`server/src/models/AppealSignature.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/models/AppealSignature.js))**:
   - `Reel` stores `caseCode` (`unique: true`), `title`, `playerTag` (`enum: ['Himass', 'TanVuu']`), `team`, `tournamentStage` (`enum: ['PGS Group Stage', 'PGS Grand Finals', 'PUBG Nations Cup', 'Handcam Audit Lab']`), `matchDate`, `videoUrl`, embedded `telemetrySchema` (`fps`, `verticalRecoilDeg`, `syncOffsetMs`, `weapon`, `optic`, `handcamVerified`), `summary`, and `endorseCount` (`min: 0`).
   - `AppealSignature` stores `{ reelId, voterHash, signedAt }` with `appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true })`.
3. **Esports Case Data & Idempotent Seeding ([`server/src/data/caseData.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/data/caseData.js), [`server/src/seed.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/seed.js))**:
   - `CASE_TIMELINE` models the 4-event chronology (`2026-09-18` Tournament Broadcast → `2026-09-23` Ban Ruling → `2026-09-25` Telemetry Audit → `2026-09-29` Community Petition).
   - `seed.js` upserts each `SEED_REELS` document using `$set: metadata` and `$setOnInsert: { endorseCount }`, allowing metadata/media paths to refresh idempotently without resetting live petition counts.
4. **Express 5 Routes & Error Handler ([`server/src/routes/reels.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/routes/reels.js), [`server/src/middleware/errorHandler.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/middleware/errorHandler.js))**:
   - `GET /api/v2/reels` queries `Reel` (with optional `player`, `stage`, and `voterHash` annotation for `endorsedByMe`).
   - `PATCH /api/v2/reels/:id/endorse` validates `ObjectId` (`400`), `voterHash` length `>= 8` (`400`), and reel existence (`404`), then calls `AppealSignature.create()` followed by `Reel.findByIdAndUpdate(id, { $inc: { endorseCount: 1 } }, { new: true })`. Duplicate submissions throw MongoDB `11000`, which Express 5 forwards directly to `errorHandler` to return **HTTP 409**.

---

## 5. Frontend Architecture (`client/`)

1. **`100dvh` Vertical Scroll-Snap & Pure CSS Marquee ([`client/src/index.css`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/client/src/index.css))**:
   - `.reels-feed` enforces `height: 100dvh; overflow-y: scroll; scroll-snap-type: y mandatory;` and each `.reel-slide` enforces `height: 100dvh; scroll-snap-align: start; scroll-snap-stop: always;`.
   - `.marquee-track` animates via `@keyframes telemetry-marquee` (18s linear infinite, pauses on hover) and disables animation under `@media (prefers-reduced-motion: reduce)`.
   - `:focus-visible` renders a `3px solid var(--cyan)` focus ring across interactive `<button>` controls for WCAG 2.2 AA keyboard navigation.
2. **IntersectionObserver Autoplay ([`client/src/components/ReelCard.jsx`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/client/src/components/ReelCard.jsx))**:
   - Observes each `.reel-slide` at `{ threshold: 0.75 }`, ensures `videoEl.muted = true`, calls `videoEl.play().then(...).catch(...)`, and pauses when scrolled out of view or unmounted.
3. **Zero-Effect Derived Filtering & Abortable Fetching ([`client/src/App.jsx`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/client/src/App.jsx), [`client/src/hooks/useReelsFeed.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/client/src/hooks/useReelsFeed.js))**:
   - `useReelsFeed` initializes a persistent `voterHash` (`uit-s3t-<uuid>`) in `localStorage`, fetches `/api/v2/reels` and `/api/v2/case-timeline` in parallel with `AbortController`, and updates state cleanly on `200` or `409`.
   - `App.jsx` derives `filteredReels` inside `useMemo` from `[reels, selectedPlayer, selectedStage]` with zero `useEffect` filtering cascades.

---

## 6. Component & Module Responsibilities

| Module | File Path | Primary Responsibilities | Hooks / Key Mechanisms |
| :--- | :--- | :--- | :--- |
| `App` | `client/src/App.jsx` | Holds filter & modal state, computes `filteredReels`, renders layout & banners | `useState`, `useMemo` |
| `useReelsFeed` | `client/src/hooks/useReelsFeed.js` | Loads reels & timeline, manages `voterHash`, handles `PATCH` endorse + `409` | `useState`, `useEffect` (`AbortController`), `useCallback` |
| `FilterHeader` | `client/src/components/FilterHeader.jsx` | Player (`ALL`, `Himass`, `TanVuu`) & stage pill toggles + Timeline button | `<button aria-pressed>` |
| `ReelsFeed` | `client/src/components/ReelsFeed.jsx` | Renders snap feed with stable `_id` keys or empty-state `Reset Filters` | Stateless |
| `ReelCard` | `client/src/components/ReelCard.jsx` | `<video>` playback, `IntersectionObserver`, SIGN / PLAY / MUTED action rail | `useRef`, `useState`, `useEffect` |
| `RecoilTelemetryHUD` | `client/src/components/RecoilTelemetryHUD.jsx` | Displays badges, 3 telemetry metric tiles, and CSS marquee | Stateless |
| `CaseTimelineModal` | `client/src/components/CaseTimelineModal.jsx` | Accessible `role="dialog"` displaying the Sept 23, 2026 event timeline | Stateless |
| `reelsRouter` | `server/src/routes/reels.js` | Express 5 endpoints `/reels`, `/case-timeline`, `/reels/:id/endorse` | Async forwarding, `$inc` |
| `errorHandler` | `server/src/middleware/errorHandler.js` | Translates `11000`, `CastError`, `ValidationError` into structured JSON errors | Express 5 error middleware |

---

## 7. Data Flow & Architecture Diagrams

### 7.1. Full-Stack Request & Proxy Architecture

```mermaid
flowchart TD
    Browser["Browser (http://localhost:5173)"] --> Vite["Vite Dev Server (:5173)\nStatic /videos/evd-*.mp4 & /api Proxy"]
    Vite -->|"Static MP4 Stream"| Videos["client/public/videos/*.mp4"]
    Vite -->|"Proxy /api/*"| Express["Express 5 API (:4000)\nserver/src/app.js"]
    Express --> Router["reelsRouter (/api/v2)"]
    Router --> ReelModel["Reel Model (Mongoose 8)"]
    Router --> SigModel["AppealSignature Model\nUnique {reelId, voterHash}"]
    Router --> Timeline["CASE_TIMELINE (Sept 23, 2026)"]
    ReelModel --> Mongo[("MongoDB (:27017)\njustice_himass_tanvuu")]
    SigModel --> Mongo
    Router -->|"Async Errors (E11000)"| ErrMW["errorHandler.js -> HTTP 409"]
```

### 7.2. Idempotent Atomic `$inc` & `E11000` Deduplication Flow

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant H as useReelsFeed (voterHash)
    participant API as PATCH /api/v2/reels/:id/endorse
    participant AS as AppealSignature Collection
    participant R as Reel Collection

    U->>H: Click SIGN button
    H->>API: PATCH { voterHash }
    API->>AS: AppealSignature.create({ reelId, voterHash })
    alt First Endorsement
        AS-->>API: Signature inserted
        API->>R: findByIdAndUpdate(id, { $inc: { endorseCount: 1 } })
        R-->>API: Updated reel (endorseCount + 1)
        API-->>H: HTTP 200 { endorsed: true, reel }
        H-->>U: Update button to SIGNED & status banner
    else Duplicate Endorsement
        AS-->>API: Throws MongoError code 11000 (E11000)
        API-->>H: errorHandler -> HTTP 409 { code: "E11000" }
        H-->>U: Keep count unchanged & show HTTP 409 (E11000) banner
    end
```

---

## 8. API & Code Contract Reference (Part 2, Slide 30)

| Method & Path | Query / Body | Success Response | Error Responses |
| :--- | :--- | :--- | :--- |
| `GET /api/health` | — | `200 OK` `{ status: 'ok', service }` | `500` |
| `GET /api/v2/reels` | `?player=&stage=&voterHash=` | `200 OK` `{ count, caseId, reels }` | `500` |
| `GET /api/v2/case-timeline` | — | `200 OK` `CASE_TIMELINE` (`CASE-2026-0923-VN-PUBG`) | `500` |
| `PATCH /api/v2/reels/:id/endorse` | Body `{ voterHash }` or `x-voter-hash` header | `200 OK` `{ endorsed: true, reel }` | `400` (`INVALID_REEL_ID`, `INVALID_VOTER_HASH`), `404` (`REEL_NOT_FOUND`), `409` (`DUPLICATE_ENDORSEMENT` / `E11000`) |

---

## 9. Media Assets, Environment & Configuration Files

- **Vite Configuration ([`client/vite.config.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/client/vite.config.js))**: Runs dev server on port `5173` and proxies `/api` requests to `http://localhost:4000` (`changeOrigin: true`).
- **Environment Templates**:
  - [`.env.example`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/.env.example): Documents `PORT=4000`, `MONGODB_URI=mongodb://127.0.0.1:27017/justice_himass_tanvuu`, and `CLIENT_ORIGIN=http://localhost:5173`.
  - `server/.env`: Untracked runtime copy excluded by [`.gitignore`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/.gitignore).
- **Local 60fps MP4 Assets (`client/public/videos/`)**:
  - Four `1280x720`, `60fps`, `4.0s` (`240` frames) H.264 MP4 files (`evd-him-001.mp4`, `evd-tvu-002.mp4`, `evd-him-003.mp4`, `evd-tvu-004.mp4`) bundled directly into `client/dist/videos/` during `npm --prefix client run build`.
