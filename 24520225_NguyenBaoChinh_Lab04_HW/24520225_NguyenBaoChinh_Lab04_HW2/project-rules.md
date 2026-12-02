# Project Governance & Workflow Protocols — Homework 2 (`project-rules.md`)

> **MANDATORY ENGINEERING GOVERNANCE CONTRACT — LAB 04 HOMEWORK 2**
> This document defines the development workflow, atomic Git commit rules, verification gates, full-stack security & accessibility standards, and Git safety protocols for **Homework 2: Full-Stack Esports Fair-Play Appeal Tribunal (Himass & TanVuu)** (`24520225_NguyenBaoChinh_Lab04_HW2`).
>
> Companion Homework 2 Documents:
> - [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md)
> - [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
> - [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)

---

## 1. Strict 4-Stage Contract-First Loop

Every full-stack feature, Mongoose schema, REST route, custom React hook, and context-driven form field in Homework 2 is governed by the **Strict 4-Stage Contract-First Loop**:

```text
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   [1] CONTRACT   │ ──► │  [2] FAIL TEST   │ ──► │  [3] IMPLEMENT   │ ──► │   [4] REFACTOR   │
│  Define API, DB  │     │  Verify missing  │     │  Write minimal   │     │  Clean code, UX  │
│  & UI Contracts  │     │  route/404/lint  │     │  code to pass    │     │  & keep lint 0   │
└──────────────────┘     └──────────────────┘     └──────────────────┘     └──────────────────┘
```

1. **`[1] Contract` — Define Schemas, REST Endpoints & UI Contracts**:
   - **Database Schemas**: `Dossier` (`playerID` unique lowercase, `playerName`, `team`, `offense`, `banMonths`, `precedentAvgMonths`, `severityScore` 1–10, `slaDeadline`) and `Appeal` (`playerID`, `representative`, `contactEmail`, `evidenceUrl`, `justification`, `{ timestamps: true }`).
   - **REST API**: `GET /api/dossiers`, `GET /api/dossiers/:playerID` (`404` when absent, includes `serverTime`), `GET /api/appeals/:playerID`, and `POST /api/appeals` (`201 Created` or `400`/`404` on invalid payload, missing dossier, or expired SLA).
   - **Frontend Contracts**: Zero-drift wall-clock SLA timer (`useAppealSlaTimer`), Context-driven `<AppealForm>` with synchronous render-pass validation (zero `useEffect`), `useMemo` Disproportionality Derived Matrix, and React Router `<BrowserRouter>` multi-route shell (`/dossier/:playerID`).
2. **`[2] Fail Test` — Verify Baseline Failure & Guardrail Checks**:
   - Confirm `server.js` aborts startup when `MONGODB_URI` is undefined, `GET /api/dossiers/unknown` returns `HTTP 404`, `POST /api/appeals` rejects invalid payloads with `HTTP 400`, and `oxlint` enforces React Hooks & purity rules.
3. **`[3] Implement` — Build Resilient Full-Stack Modules**:
   - Implement Express 5 + Mongoose 8 backend (`server/models/Dossier.js`, `server/models/Appeal.js`, `server/seed.js`, `server/server.js`) and React 19 frontend (`useAppealSlaTimer.js`, `FormContext.jsx`, `InputField.jsx`, `ShowData.jsx`, `AppealForm.jsx`, `DossierView.jsx`, `TribunalLayout.jsx`, `App.jsx`).
4. **`[4] Refactor` — Polish Accessibility, Route Transitions & Verify Zero Warnings**:
   - Key `<AppealForm key={dossier.playerID} />` per route so draft inputs and live inspector state reset cleanly across dossier switches, render per-player appeal history, and verify `npm run lint` + `npm run build` + live API verification.

---

## 2. Atomic Git Commits

Every milestone in Homework 2 is recorded as an isolated, atomic Git commit following Conventional Commits:

```bash
init: scaffold HW2 tribunal repo and governance files
feat(server): add Express + Mongoose 8 API for Himass & TanVuu dossiers and appeals
feat(client): add multi-route dossiers, context appeal form, and zero-drift SLA timer
docs: complete AI_FAILURE_AUDIT and project governance docs
```

### Commit Discipline Rules
- **One Isolated Scope Per Commit**: Separate repository scaffolding (`361604d`), Express + Mongoose 8 persistence (`a419a94`), React 19 + Router client (`05864b5`), and governance documentation.
- **Never Commit Secrets**: `.env` and `node_modules/` remain excluded via `.gitignore`; only `.env.example` is tracked.
- **No History Rewriting**: Never execute `git commit --amend`, `git reset --hard`, or `git rebase` on committed history.
- **No Force Pushing**: Never execute `git push --force`.

---

## 3. Mandatory Verification Gates

All verification gates below must pass before completing Homework 2:

1. **Client Static Analysis Gate (`oxlint`)**: `cd client && npm run lint` must exit with code `0` (`0 warnings and 0 errors`).
2. **Client Production Build Gate (`vite build`)**: `cd client && npm run build` must exit with code `0` and output `client/dist/`.
3. **Environment & Security Gate**:
   - `server/server.js` must throw immediately if `process.env.MONGODB_URI` is undefined.
   - CORS must restrict origin via `process.env.CLIENT_ORIGIN || 'http://localhost:5173'`.
4. **Mongoose 8 Compliance Gate**:
   - Pin `"mongoose": "^8"` in `server/package.json` (`8.24.12` installed; avoid Mongoose 9 breaking changes).
   - Connect via `mongoose.connect(process.env.MONGODB_URI)` without deprecated `useNewUrlParser` or `useUnifiedTopology` options.
   - Use `.lean()` on read-only queries (`GET /api/dossiers`, `GET /api/dossiers/:playerID`, `GET /api/appeals/:playerID`, and SLA lookup in `POST /api/appeals`).
5. **Zero `useEffect` Validation & Zero-Drift Timer Gate**:
   - `AppealForm.jsx` must compute `errors` and `isValid` synchronously during render with zero `useEffect` hooks.
   - `useAppealSlaTimer.js` must compute `Math.max(0, targetMs - Date.now())` and resynchronize immediately on `document` `visibilitychange` when `document.visibilityState === 'visible'`.
6. **WCAG Accessibility & Semantic HTML Gate**:
   - `InputField.jsx` uses `useId()` for `<label htmlFor>` / error ID binding, `aria-invalid`, `aria-describedby`, and `role="alert"`.
   - `ShowData.jsx` and `DossierView.jsx` use semantic `<dl>/<dt>/<dd>` description lists; loading uses `role="status" aria-busy="true"`; 404/error states use `role="alert"`; SLA countdown uses `aria-live="polite"`.

---

## 4. Git Safety Protocol

Before running any Git operation, inspect repository state:

```bash
git status --short
git branch --show-current
git log --oneline -10
```

Never execute destructive Git commands (`git reset --hard`, `git clean -fd`, `git checkout -- .`) or stage `.env` credential files.
