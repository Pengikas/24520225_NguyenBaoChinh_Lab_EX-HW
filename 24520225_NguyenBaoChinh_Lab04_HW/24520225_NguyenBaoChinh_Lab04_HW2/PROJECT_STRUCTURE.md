# Project Structure & Architecture — Homework 2: Esports Fair-Play Appeal Tribunal

## 1. Project Overview

This repository (`24520225_NguyenBaoChinh_Lab04_HW2`) implements **Homework 2: Full-Stack Esports Fair-Play Appeal Tribunal (Himass & TanVuu)** for Lab 04 of Web Application Development (MSIS207 / UIT).

The application delivers a full-stack legal-review and appeal submission portal featuring:
1. **Multi-Route Dossier Navigation**: Declarative `<BrowserRouter>` + `<Routes>` + `<Outlet>` shell routing `/dossier/himass`, `/dossier/tanvuu`, index redirect, and `404` route/API boundaries.
2. **Zero-Drift SLA Countdown Hook (`useAppealSlaTimer`)**: Computes remaining time from wall-clock difference (`targetMs - Date.now()`) and resynchronizes immediately via `visibilitychange` to prevent browser background-tab throttling drift.
3. **Context-Driven Appeal Form Engine (Zero `useEffect`)**: Synchronous render-pass validation shared over `FormContext`, accessible `InputField` controls (`useId()`, `aria-invalid`, `aria-describedby`, `role="alert"`), and semantic `<dl>` `<ShowData>` JSON persistence inspection.
4. **Disproportionality Derived Matrix**: Synchronous `useMemo` computation of sanction-to-precedent ratio, excess months, fairness index, and appeal merit verdict.
5. **Express 5 + Mongoose 8 Persistence Layer**: MongoDB-backed REST API (`esports_tribunal_db`) with `.lean()` queries, fail-fast `MONGODB_URI` validation, and strict client-server payload validation parity.

Companion Homework 2 Governance Documents:
- [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)
- [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
- [`project-rules.md`](./project-rules.md)

---

## 2. Technology Stack

Inspected directly from [`client/package.json`](./client/package.json) and [`server/package.json`](./server/package.json):

### 2.1. Frontend (`client/`)

| Category | Package | Version | Architectural Role |
| :--- | :--- | :--- | :--- |
| **UI Library** | `react`, `react-dom` | `^19.3.1` | Functional components, `useId`, `useMemo`, `FormContext`, synchronous derived validation |
| **Client Router** | `react-router` | `^8.5.3` | `<BrowserRouter>`, `<Routes>`, `<Route>`, `<Navigate>`, `<NavLink>`, `<Outlet>`, `useParams` |
| **Bundler & Dev Server** | `vite`, `@vitejs/plugin-react` | `^8.4.0`, `^6.3.0` | Fast ESM dev server (`http://localhost:5173`) and production bundler (`dist/`) |
| **Static Linter** | `oxlint` | `^1.94.0` | React Hooks & constant-export static analysis (`npm run lint`) |

### 2.2. Backend & Database (`server/`)

| Category | Package | Version | Architectural Role |
| :--- | :--- | :--- | :--- |
| **Web Framework** | `express` | `^5.3.0` | REST API server (`http://localhost:4001`) for `/api/dossiers` and `/api/appeals` |
| **ODM / Database** | `mongoose` | `^8.24.12` | MongoDB connection, `Dossier` & `Appeal` schemas, and `.lean()` queries |
| **CORS Middleware** | `cors` | `^2.8.6` | Origin restriction via `process.env.CLIENT_ORIGIN` (`http://localhost:5173`) |
| **Environment Config** | `dotenv` | `^18.0.10` | Loads `PORT`, `MONGODB_URI`, and `CLIENT_ORIGIN` from `server/.env` |

---

## 3. Actual Directory Tree (`24520225_NguyenBaoChinh_Lab04_HW2`)

```text
24520225_NguyenBaoChinh_Lab04_HW2/
├── .env.example                         # Environment template (PORT=4001, MONGODB_URI, CLIENT_ORIGIN)
├── .gitignore                           # Ignores node_modules/, .env, dist/, .DS_Store
├── AI_FAILURE_AUDIT.md                  # AI failure audit & verification matrix
├── PROJECT_STRUCTURE.md                 # Full-stack architecture, directory tree & API catalog
├── TASK_DECOMPOSITION.md                # 4-Stage Contract-First milestone breakdown
├── project-rules.md                     # Mandatory engineering governance & verification gates
├── client/                              # React 19 + Vite 8 Frontend SPA
│   ├── .gitignore                       # Client ignore rules
│   ├── .oxlintrc.json                   # Oxlint configuration (react/rules-of-hooks, only-export-components)
│   ├── README.md                        # Vite template notes
│   ├── index.html                       # Document shell ("Esports Fair-Play Appeal Tribunal — Himass & TanVuu")
│   ├── package-lock.json                # Client npm lockfile
│   ├── package.json                     # Client dependencies & scripts (dev, build, lint, preview)
│   ├── vite.config.js                   # Vite configuration
│   ├── public/                          # Static public assets (favicon.svg, icons.svg)
│   └── src/
│       ├── main.jsx                     # React root entry mounting <App /> in <StrictMode>
│       ├── App.jsx                      # BrowserRouter + Routes (/ -> /dossier/himass, dossier/:playerID, *)
│       ├── App.css                      # Unused template CSS
│       ├── index.css                    # Tribunal dark-theme layout, matrix cards, form & error styles
│       ├── hooks/
│       │   └── useAppealSlaTimer.js     # Zero-drift SLA timer (Date.now() delta + visibilitychange resync)
│       └── components/
│           ├── TribunalLayout.jsx       # Sidebar NavLink navigation + <Outlet /> content shell
│           ├── DossierView.jsx          # AbortController fetch, 404 guard, useMemo matrix & appeals list
│           ├── AppealForm.jsx           # Context provider + synchronous render validation + POST /api/appeals
│           └── form/
│               ├── FormContext.jsx      # React Context + useFormContext() guard
│               ├── InputField.jsx       # Accessible input/textarea bound with useId() & aria-describedby
│               └── ShowData.jsx         # Semantic <dl> inspector for persisted MongoDB appeal records
└── server/                              # Express 5 + Mongoose 8 Backend API
    ├── .env                             # Local runtime environment config (gitignored)
    ├── package-lock.json                # Server npm lockfile
    ├── package.json                     # Server ESM config ("type": "module") & scripts (start, seed)
    ├── server.js                        # Express app, MONGODB_URI guard, CORS, /api/dossiers & /api/appeals
    ├── seed.js                          # Seeds Himass & TanVuu dossiers into esports_tribunal_db
    └── models/
        ├── Dossier.js                   # Mongoose schema for player sanction dossiers
        └── Appeal.js                    # Mongoose schema for submitted appeal records (with timestamps)
```

---

## 4. Full-Stack Architecture & Data Flow

```mermaid
sequenceDiagram
    participant User as User / Browser Tab
    participant Router as DossierView.jsx (useParams + AbortController)
    participant Timer as useAppealSlaTimer.js (Date.now + visibilitychange)
    participant Form as AppealForm.jsx (FormContext, Zero useEffect)
    participant API as Express 5 API (server.js)
    participant DB as MongoDB (esports_tribunal_db)

    User->>Router: Navigate to /dossier/himass or /dossier/tanvuu
    Router->>API: GET /api/dossiers/:playerID (AbortController signal)
    API->>DB: Dossier.findOne({ playerID }).lean()
    DB-->>API: Dossier document (or null -> 404)
    API-->>Router: 200 OK { ...dossier, serverTime } (or 404)
    Router->>API: GET /api/appeals/:playerID
    API->>DB: Appeal.find({ playerID }).sort({ createdAt: -1 }).lean()
    API-->>Router: 200 OK Appeal[]

    Note over Router,Timer: Derived synchronously:<br/>useMemo disproportionality matrix<br/>+ wall-clock SLA countdown

    User->>Form: Fill fields & submit valid appeal
    Note over Form: Synchronous validation pass:<br/>errors = validateAppeal(values)
    Form->>API: POST /api/appeals { playerID, representative, contactEmail, evidenceUrl, justification }
    API->>DB: Validate payload + dossier + active SLA -> Appeal.create(...)
    DB-->>API: Saved Appeal document
    API-->>Form: 201 Created JSON
    Form-->>User: Render <ShowData /> inspector & prepend to appeals history
```

---

## 5. Backend API & Mongoose Schema Reference

### 5.1. Mongoose 8 Models (`server/models/`)

| Model | File | Fields & Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `Dossier` | [`server/models/Dossier.js`](./server/models/Dossier.js) | `playerID: String (required, unique, lowercase, trim)`, `playerName`, `team`, `offense`, `banMonths: Number`, `precedentAvgMonths: Number`, `severityScore: Number (1..10)`, `slaDeadline: Date` | Seeded by [`server/seed.js`](./server/seed.js): `himass` (`12m`, `48h` SLA) and `tanvuu` (`6m`, `24h` SLA). |
| `Appeal` | [`server/models/Appeal.js`](./server/models/Appeal.js) | `playerID: String (required, lowercase, trim)`, `representative`, `contactEmail`, `evidenceUrl`, `justification` | Configured with `{ timestamps: true }` for `createdAt` and `updatedAt`. |

### 5.2. REST Endpoints (`server/server.js`)

| Method | Endpoint | Success Response | Error Response | Implementation Highlights |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/dossiers` | `200 OK` — `Dossier[]` | `500` — `{ error }` | Uses `Dossier.find().lean()`. |
| `GET` | `/api/dossiers/:playerID` | `200 OK` — `{ ...dossier, serverTime }` | `404` — `{ error: 'Dossier not found' }` | Case-insensitive lookup (`toLowerCase()`) via `.lean()`. |
| `GET` | `/api/appeals/:playerID` | `200 OK` — `Appeal[]` | `500` — `{ error }` | Sorted newest-first (`{ createdAt: -1 }`) via `.lean()`. |
| `POST` | `/api/appeals` | `201 Created` — `Appeal` | `400` / `404` — `{ error }` | Enforces client-matching email/URL/20-char checks, verifies dossier existence (`404`) and active SLA (`400`). |
