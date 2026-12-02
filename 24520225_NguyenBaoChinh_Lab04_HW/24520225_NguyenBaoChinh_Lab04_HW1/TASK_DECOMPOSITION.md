# Task Decomposition & Contract-First Roadmap — Homework 1: Full-Stack Interactive Card-Swipe Deck

## 1. Mandatory Development Workflow: Strict 4-Stage Contract-First Loop

All full-stack engineering tasks in **Homework 1** (`24520225_NguyenBaoChinh_Lab04_HW1` — *"Dating Without Commitment" / 'Hen Ho Nhung Khong Yeu' Edition*) follow the **Strict 4-Stage Contract-First Loop** defined in [`project-rules.md`](./project-rules.md):

```mermaid
flowchart LR
    C1["[1] CONTRACT\nDefine Mongoose schemas,\nREST API & derived-state\nswipe/undo contracts"] --> C2["[2] FAIL TEST\nVerify env guard, 400 payload\nvalidation & lint purity\ngates catch defects"]
    C2 --> C3["[3] IMPLEMENT\nBuild Express 5 + Mongoose 8\nAPI, useSwipeDeck hook &\ndual-input SwipeDeck"]
    C3 --> C4["[4] REFACTOR\nAdd 4-way drag physics,\nfly-out/undo animations &\nzero-warning build"]
```

### Stage Definitions for Homework 1
- **`[1] CONTRACT`**:
  - Define backend Mongoose 8 schemas (`Profile`, `Swipe`), environment variable contract (`.env.example`), and REST API payloads (`GET /api/profiles`, `POST /api/swipe`).
  - Define frontend `useSwipeDeck` hook interface (`{ profiles, loading, error, persistSwipe }`), LIFO `history` stack item shape (`{ profile, action }`), synchronous derived metrics (`LIKE +10`, `SUPER +20`, `PASS -5`), and 4-directional gesture thresholds (`SWIPE_THRESHOLD = 65px`).
- **`[2] FAIL TEST`**:
  - Verify `server.js` aborts startup when `MONGODB_URI` is absent, `POST /api/swipe` rejects malformed actions with `400 Bad Request`, and `oxlint` enforces React Hooks & purity rules (`0 warnings, 0 errors`).
- **`[3] IMPLEMENT`**:
  - Implement `server/models/Profile.js`, `server/models/Swipe.js`, `server/server.js`, `server/seed.js`, `client/src/hooks/useSwipeDeck.js`, `client/src/components/SwipeDeck.jsx`, and `client/src/App.jsx`.
- **`[4] REFACTOR`**:
  - Upgrade pointer interaction into real-time 4-way card dragging (`Left: Pass`, `Right: Like`, `Up: Super`, `Down: Undo`) with directional stamps, stacked next-card preview, smooth CSS keyframe fly-out/undo transitions, English UI localization, and clean production build (`vite build`).

Companion Homework 1 Documents:
- [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md)
- [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)
- [`project-rules.md`](./project-rules.md)

---

## 2. Homework 1 Milestone & Task Breakdown

### Milestone M0 — Monorepo Scaffolding & Environment Security Contract

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW1-M0.1** | Scaffold `client/` (React 19 + Vite 8 + Oxlint) and `server/` (Express 5 + Mongoose 8) workspace directories with `.gitignore` and `.env.example`. | None | `.gitignore`, `.env.example`, `client/package.json`, `server/package.json` | `.env` and `node_modules/` are gitignored; `.env.example` documents `PORT`, `MONGODB_URI`, and `CLIENT_ORIGIN` (`commit 21ea45d`). | `[x]` |
| **HW1-M0.2** | Establish governance placeholder files for architecture, task decomposition, rules, and AI failure auditing. | HW1-M0.1 | `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, `PROJECT_STRUCTURE.md` | Governance structure initialized at repository root (`commit 21ea45d`). | `[x]` |

---

### Milestone M1 — Full-Stack Persistence Layer (Express 5 + Mongoose 8)

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW1-M1.1** | Define Mongoose 8 `Profile` and `Swipe` schemas with required field validation and enum constraints (`LIKE`, `PASS`, `SUPER`). | HW1-M0.1 | `server/models/Profile.js`, `server/models/Swipe.js` | `Swipe` references `Profile` via `ObjectId`, restricts `action` to `['LIKE', 'PASS', 'SUPER']`, and records `timestamps` (`commit 51f5efe`). | `[x]` |
| **HW1-M1.2** | Implement Express 5 API (`GET /api/profiles`, `POST /api/swipe`) with `MONGODB_URI` security guard, CORS, `.lean()` queries, and `try/catch` error handling. | HW1-M1.1 | `server/server.js` | Connects via Mongoose 8 without deprecated flags; `GET /api/profiles` uses `.lean()`; `POST /api/swipe` returns `201` or `400` (`commit 51f5efe`). | `[x]` |
| **HW1-M1.3** | Create idempotent database seed script populating 4 candidate profiles into `hhnky_db`. | HW1-M1.1 | `server/seed.js` | `node seed.js` clears stale profiles, inserts 4 English sample profiles, and disconnects cleanly (`commits 51f5efe, 69e0aaf`). | `[x]` |

---

### Milestone M2 — Data-Fetching Hook, LIFO Undo Stack & Derived Score Engine

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW1-M2.1** | Implement `useSwipeDeck` custom hook with `AbortController` fetch lifecycle and `persistSwipe` POST helper. | HW1-M1.2 | `client/src/hooks/useSwipeDeck.js` | Cancels in-flight `fetch` on unmount; exposes `profiles`, `loading`, `error`, and `persistSwipe` (`commit b613636`). | `[x]` |
| **HW1-M2.2** | Implement LIFO `history` stack and synchronous derived state (`swipedIds`, `remainingCards`, `currentCard`, asymmetric `score`) without `useEffect`. | HW1-M2.1 | `client/src/components/SwipeDeck.jsx` | `score` computes `LIKE (+10)`, `SUPER (+20)`, `PASS (-5)` purely during render; Undo pops last item and restores exact prior score (`commit b613636`). | `[x]` |
| **HW1-M2.3** | Configure React Router v7 `<BrowserRouter>` root shell and semantic WCAG status/button attributes. | HW1-M2.2 | `client/src/App.jsx`, `client/index.html` | `/` renders `<SwipeDeck />`; loading/error states expose `role="status"` / `role="alert"`; all buttons carry `aria-label` (`commits b613636, 69e0aaf`). | `[x]` |

---

### Milestone M3 — Dual Keyboard & 4-Way Interactive Swipe Gesture Upgrade

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW1-M3.1** | Implement dual keyboard shortcuts (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown` / `Backspace`) and pointer capture tracking (`onPointerDown`, `onPointerMove`, `onPointerUp`, `onPointerCancel`). | HW1-M2.2 | `client/src/components/SwipeDeck.jsx` | Dragging left (`Pass`), right (`Like`), up (`Super`), and down (`Undo` — on active card and empty state) triggers actions reliably across mouse and touch (`commit 9a7c6d1`). | `[x]` |
| **HW1-M3.2** | Add real-time card drag transforms, directional stamp badges (`✕ PASS`, `♥ LIKE`, `★ SUPER`, `↺ UNDO`), stacked next-card preview, and CSS fly-out / undo-in animations. | HW1-M3.1 | `client/src/components/SwipeDeck.jsx`, `client/src/index.css` | Card follows pointer smoothly, springs back below `65px` threshold, flies off from release coordinates on commit, and slides back in on Undo (`commit 9a7c6d1`). | `[x]` |

---

### Milestone M4 — Static Purity Audit, Production Build & Governance Documentation

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW1-M4.1** | Resolve React Compiler purity lint warning (`Date.now()` -> pure `animSeq` state counter) and verify `oxlint` + `vite build`. | HW1-M3.2 | `client/src/components/SwipeDeck.jsx` | `npm run lint` reports `0 warnings and 0 errors`; `npm run build` succeeds cleanly in Vite v8.4.0 (`commit 9a7c6d1`). | `[x]` |
| **HW1-M4.2** | Author complete Homework 1 engineering documentation (`project-rules.md`, `PROJECT_STRUCTURE.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`). | HW1-M4.1 | `project-rules.md`, `PROJECT_STRUCTURE.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md` | All 4 Markdown documents accurately reflect the implemented full-stack architecture and verification results. | `[x]` |
