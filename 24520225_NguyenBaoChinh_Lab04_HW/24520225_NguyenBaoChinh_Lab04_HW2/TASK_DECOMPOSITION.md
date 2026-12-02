# Task Decomposition & Contract-First Roadmap — Homework 2: Esports Fair-Play Appeal Tribunal

## 1. Mandatory Development Workflow: Strict 4-Stage Contract-First Loop

All full-stack tasks in **Homework 2** (`24520225_NguyenBaoChinh_Lab04_HW2` — *Full-Stack Esports Fair-Play Appeal Tribunal: Himass & TanVuu*) follow the **Strict 4-Stage Contract-First Loop** defined in [`project-rules.md`](./project-rules.md):

```mermaid
flowchart LR
    C1["[1] CONTRACT\nDefine Dossier & Appeal schemas,\nREST routes, SLA timer &\nContext form contracts"] --> C2["[2] FAIL TEST\nVerify env guard, 404/400\nvalidation parity & oxlint\npurity checks"]
    C2 --> C3["[3] IMPLEMENT\nBuild Express 5 + Mongoose 8\nAPI, zero-drift timer &\nContext-driven AppealForm"]
    C3 --> C4["[4] REFACTOR\nAdd route-keyed form reset,\nappeal history list & live\nfull-stack verification"]
```

Companion Homework 2 Documents:
- [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md)
- [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)
- [`project-rules.md`](./project-rules.md)

---

## 2. Homework 2 Milestone & Task Breakdown

### Milestone M0 — Repository Scaffolding & Governance Contract

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW2-M0.1** | Initialize Git repo with `.gitignore` and `.env.example` (`PORT=4001`, `MONGODB_URI`, `CLIENT_ORIGIN`). | None | `.gitignore`, `.env.example` | `.env`, `node_modules/`, and `dist/` are excluded from Git (`commit 361604d`). | `[x]` |
| **HW2-M0.2** | Create governance placeholder files (`project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, `PROJECT_STRUCTURE.md`). | HW2-M0.1 | 4 root Markdown docs | Initial governance scaffold committed cleanly (`commit 361604d`). | `[x]` |

---

### Milestone M1 — Backend Persistence Layer (`server/` — Express 5 + Mongoose 8)

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW2-M1.1** | Define Mongoose 8 `Dossier` and `Appeal` schemas in `server/models/`. | HW2-M0.1 | `server/models/Dossier.js`, `server/models/Appeal.js` | `Dossier` enforces unique lowercase `playerID` and `severityScore` (1–10); `Appeal` stores trimmed appeal fields with `{ timestamps: true }` (`commit a419a94`). | `[x]` |
| **HW2-M1.2** | Implement `server/seed.js` for Himass (`12m` ban, `48h` SLA) and TanVuu (`6m` ban, `24h` SLA) dossiers. | HW2-M1.1 | `server/seed.js` | Running `node seed.js` outputs `Seeded Himass & TanVuu dossiers!` into `esports_tribunal_db` (`commit a419a94`). | `[x]` |
| **HW2-M1.3** | Implement `server/server.js` with `MONGODB_URI` guard, CORS, `.lean()` queries, `404` dossier guard, and client-server validation parity on `POST /api/appeals`. | HW2-M1.2 | `server/server.js`, `server/package.json` | Uses Mongoose `^8.24.12` without legacy flags; `GET /api/dossiers/:playerID` returns `200` or `404`; `POST /api/appeals` returns `201` or `400`/`404` (`commit a419a94`). | `[x]` |

---

### Milestone M2 — Zero-Drift SLA Timer & Context-Driven Form Engine (`client/`)

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW2-M2.1** | Scaffold React 19 + Vite 8 + Oxlint + React Router frontend in `client/`. | HW2-M0.1 | `client/package.json`, `client/index.html` | `oxlint` configured with React Hooks/purity rules and `react-router` installed (`commit 05864b5`). | `[x]` |
| **HW2-M2.2** | Implement `useAppealSlaTimer` using `targetMs - Date.now()` and Page Visibility API `visibilitychange` resync. | HW2-M2.1 | `client/src/hooks/useAppealSlaTimer.js` | Countdown avoids interval drift across background tabs and exposes `{ remainingMs, isExpired, formatted }` (`commit 05864b5`). | `[x]` |
| **HW2-M2.3** | Implement Context-Driven Form Engine (`FormContext`, `InputField`, `ShowData`) and synchronous `AppealForm` with zero `useEffect`. | HW2-M2.1 | `client/src/components/form/*`, `client/src/components/AppealForm.jsx` | Uses `useId()`, `aria-invalid`, `aria-describedby`, `<dl>` inspector, and synchronous validation (`commit 05864b5`). | `[x]` |

---

### Milestone M3 — Multi-Route Dossier Views & Disproportionality Matrix (`client/`)

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW2-M3.1** | Build `DossierView` with `useParams()`, `AbortController` cleanup, `404` boundary, `useMemo` Disproportionality Matrix, and per-player appeal history. | HW2-M1.3, HW2-M2.2, HW2-M2.3 | `client/src/components/DossierView.jsx` | Renders `ratio`, `excessMonths`, `fairnessIndex`, `verdict`, `<AppealForm key={dossier.playerID} />`, and submitted appeals list (`commit 05864b5`). | `[x]` |
| **HW2-M3.2** | Configure `TribunalLayout` sidebar navigation and `App.jsx` `<BrowserRouter>` routes (`/dossier/himass`, `/dossier/tanvuu`, `*` 404). | HW2-M3.1 | `client/src/components/TribunalLayout.jsx`, `client/src/App.jsx`, `client/src/index.css` | Index redirects to `/dossier/himass`; unknown routes show `role="alert"` 404 boundary (`commit 05864b5`). | `[x]` |

---

### Milestone M4 — Static Gates, Full-Stack Runtime Verification & Governance Docs

| Task ID | Description | Prerequisites | Deliverables | Acceptance Criteria | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **HW2-M4.1** | Execute `npm run lint`, `npm run build`, and live end-to-end HTTP checks against `localhost:4001` and `localhost:5173`. | HW2-M3.2 | Verified build & live runtime outputs | `oxlint`: `0 warnings, 0 errors`; `vite build` succeeds; all 4 REST endpoints + `404`/`400`/`201` + Vite `200 OK` verified. | `[x]` |
| **HW2-M4.2** | Finalize `project-rules.md`, `TASK_DECOMPOSITION.md`, `PROJECT_STRUCTURE.md`, and `AI_FAILURE_AUDIT.md`. | HW2-M4.1 | 4 root Markdown docs | All 4 documents accurately reflect exact package versions, file paths, commits, and observed test results. | `[x]` |
