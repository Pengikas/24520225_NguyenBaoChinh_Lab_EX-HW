# AI Failure Audit — Homework 2: Full-Stack Esports Fair-Play Appeal Tribunal (Himass & TanVuu)

## 1. Project Context

This audit evaluates **Homework 2 (`24520225_NguyenBaoChinh_Lab04_HW2`)** — **Full-Stack Esports Fair-Play Appeal Tribunal (Himass & TanVuu)** for Lab 04 of Web Application Development (MSIS207 / UIT).

Building upon Lab 04 architectural principles (accessible WAI-ARIA feedback, declarative React Router v7+ navigation, and zero-`useEffect` derived state), Homework 2 enforces four strict full-stack engineering contracts:
1. **Zero-Drift Wall-Clock SLA Timer (`useAppealSlaTimer.js`)**: Accurate countdown resilient to browser tab throttling.
2. **Context-Driven Form Engine with Zero `useEffect` Validation (`FormContext.jsx`, `InputField.jsx`, `ShowData.jsx`, `AppealForm.jsx`)**: Synchronous render-pass validation and accessible `<label>` / `aria-invalid` / `aria-describedby` wiring.
3. **Multi-Route Dossier Views & `useMemo` Disproportionality Matrix (`DossierView.jsx`, `TribunalLayout.jsx`, `App.jsx`)**: Route-parameter fetching with `AbortController`, `404` boundary handling, and derived fairness metrics.
4. **Express 5 + Mongoose 8 Persistence Layer (`server/server.js`, `server/seed.js`, `server/models/*`)**: Clean Mongoose 8 `async/await` + `.lean()` endpoints with client-server validation parity.

Companion Homework 2 Documents:
- [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md)
- [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
- [`project-rules.md`](./project-rules.md)

---

## 2. Expected Specification vs. Actual Implementation

| Architectural Dimension | Expected Specification | Actual Implementation in `24520225_NguyenBaoChinh_Lab04_HW2` | Audit Verdict |
| :--- | :--- | :--- | :---: |
| **Zero-Drift SLA Countdown** | Compute remaining time from `targetMs - Date.now()` with `visibilitychange` resync | `useAppealSlaTimer.js` computes `Math.max(0, targetMs - Date.now())` inside `computeRemainingMs`, runs a 1s interval, and attaches a `document` `visibilitychange` listener to resync immediately when `document.visibilityState === 'visible'`. | **MATCHES** |
| **Context Form Engine (Zero `useEffect`)** | Synchronous validation in render pass; `FormContext` + `InputField` (`useId`, `aria-invalid`, `aria-describedby`) + `<dl>` `ShowData` | `AppealForm.jsx` computes `errors = validateAppeal(values)` and `isValid` directly during render (zero `useEffect` hooks). `InputField.jsx` binds `useId()`, `aria-invalid`, `aria-describedby`, and `role="alert"`. `ShowData.jsx` renders semantic `<dl>/<dt>/<dd>`. | **MATCHES** |
| **Multi-Route Dossier & Matrix** | React Router `/dossier/:playerID`, `AbortController`, `404` guard, `useMemo` matrix | `App.jsx` maps `/` -> `/dossier/himass`, `dossier/:playerID` -> `<DossierView />`, and `*` -> `404`. `DossierView.jsx` aborts stale requests on route changes, handles HTTP `404`, and memoizes `computeDisproportionalityMatrix(dossier)`. | **MATCHES** |
| **Express 5 + Mongoose 8 Backend** | `async/await` `.lean()` reads, Mongoose 8 without deprecated flags, client-server validation parity | `server/package.json` pins `mongoose@^8` (`8.24.12`), `server.js` enforces `MONGODB_URI` guard, uses `.lean()`, returns `404` for unknown dossiers, and validates email/URL/justification + dossier/SLA state on `POST /api/appeals`. | **MATCHES** |

---

## 3. Audited AI Failure Modes (Caught & Prevented)

| ID | Failure Mode | Root Cause | Impact | Detection | Prevention / Resolution |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **HW2-AF01** | **SLA Timer Drift Under Browser Tab Throttling** | AI-generated countdowns commonly decrement a counter (`setSeconds(s => s - 1)`) inside `setInterval(..., 1000)`. Modern browsers throttle background-tab timers to 1/min or suspend them. | SLA deadline drifts behind real wall-clock time when a user switches tabs, allowing expired appeal submissions or misreporting remaining hours. | Architectural inspection against Slide 21/33 Zero-Drift Timer contract. | Computed `Math.max(0, new Date(deadlineIso).getTime() - Date.now())` on every tick and added a `document.addEventListener('visibilitychange', ...)` handler that resyncs immediately when the tab becomes visible. |
| **HW2-AF02** | **`useEffect` Form Validation Waterfall & Stale Render State** | LLMs frequently place `setErrors(validate(values))` inside `useEffect([values])`, causing an extra render cycle after every keystroke and enabling brief invalid submit states. | Unnecessary double renders on every input change, flicker of validation messages, and fragile synchronization bugs. | Static code review of `AppealForm.jsx` against Slide 24–25 Zero-`useEffect` contract. | Computed `const errors = validateAppeal(values)` and `const isValid = Object.keys(errors).length === 0` synchronously during render inside `AppealForm.jsx` with zero `useEffect` hooks. |
| **HW2-AF03** | **Accidental Mongoose 9 Major Version Drift & Legacy v5/v6 Patterns** | Running unpinned `npm install mongoose` resolves to `mongoose@9.13.1` (breaking the Mongoose 8 spec), while older LLM training data emits deprecated `useNewUrlParser`/`useUnifiedTopology` flags or React Router v5 `<Switch>`/`component={}`. | Potential Mongoose 9 behavioral divergence or startup deprecation errors, and broken React Router v7+ routing APIs. | Checked `npm view mongoose version` (`9.13.1`) before installing `server/` dependencies and inspected router syntax. | Explicitly installed `"mongoose@^8"` (`8.24.12`), omitted deprecated connection options, and used declarative React Router `<BrowserRouter>`, `<Routes>`, `<Route element={...}>`, and `NavLink className={({ isActive }) => ...}`. |
| **HW2-AF04** | **Stale Form State Across `/dossier/himass` ↔ `/dossier/tanvuu` Route Switches** | Navigating between sibling routes that render the same `<DossierView />` component reuses the mounted `<AppealForm />` instance, preserving draft text, `touched` errors, and previous player's `<ShowData />` inspector. | A user switching from Himass to TanVuu could see Himass's validation errors or submitted receipt still rendered under TanVuu's dossier. | Component lifecycle review of `DossierView.jsx` across dynamic `:playerID` route transitions. | Passed `key={dossier.playerID}` to `<AppealForm />` inside `DossierView.jsx` so React cleanly resets form values, `touched` flags, and `submittedRecord` whenever the active dossier changes, while loading `GET /api/appeals/:playerID` history per player. |
| **HW2-AF05** | **Uncancelled `fetch` Race Conditions & Unchecked Non-404 Failures** | Rapidly toggling `/dossier/himass` -> `/dossier/tanvuu` without `AbortController` allows a slower prior response to overwrite the newer dossier; checking only `res.status === 404` also misses HTTP `500` responses. | Wrong player's dossier/matrix displayed on screen or silent `JSON.parse` crash on error pages. | Inspection of `DossierView.jsx` `useEffect` lifecycle. | Wired a shared `AbortController` signal to both `fetch(/api/dossiers/${playerID})` and `fetch(/api/appeals/${playerID})`, guarded all state updates with `!controller.signal.aborted`, handled `404` explicitly, and threw on non-`ok` responses. |
| **HW2-AF06** | **Client-Only Validation Bypass, Initial-Frame `EXPIRED` Flash & MongoDB `--dbpath` Permissions** | Weak backend checks (`contactEmail.includes('@')`, `evidenceUrl.startsWith('http')`) accept malformed inputs like `@` or `http` without `://`, initializing `useState(0)` flashes `EXPIRED` before mount `useEffect` syncs, and `/Users/chinh/data/db` contains root-owned `WiredTiger` files. | Malformed records saved to MongoDB, transient `EXPIRED` flash on load, and `mongod` startup failure. | Inspected `server.js` validation regexes, `useAppealSlaTimer.js` initial state, and `ls -la /Users/chinh/data/db`. | Matched client regexes on `server/server.js` + verified dossier existence (`404`) and active SLA (`400`), initialized timer state to `null` (`isExpired: remainingMs !== null && remainingMs <= 0`), and launched `mongod` with user-owned `--dbpath /Users/chinh/mongodb/data`. |

---

## 4. Verification Matrix (Homework 2)

Every verification check below was executed directly in `24520225_NguyenBaoChinh_Lab04_HW2`:

| Requirement | Verification Method | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **Oxlint Static Analysis** | `cd client && npm run lint` | `0 warnings and 0 errors` | `Found 0 warnings and 0 errors. Finished in 54ms on 10 files with 104 rules` | **PASS** |
| **Vite Production Build** | `cd client && npm run build` | Clean production bundle in `client/dist/` | `vite v8.4.1` built `dist/index.html` (`0.50 kB`), CSS (`2.97 kB`), and JS (`266.04 kB`) in `2.22s` | **PASS** |
| **MongoDB Seed (`esports_tribunal_db`)** | `cd server && node seed.js` | Seeds Himass & TanVuu dossiers | Printed `Seeded Himass & TanVuu dossiers!` | **PASS** |
| **Dossier & 404 Endpoints** | Node `fetch` against `http://127.0.0.1:4001` | `200` for `/api/dossiers`, `/himass`, `/tanvuu`; `404` for `/unknown` | `/api/dossiers`: `200` (2 items); `/himass`: `200` (`banMonths: 12`, `serverTime`); `/tanvuu`: `200` (`banMonths: 6`, `serverTime`); `/unknown`: `404 { error: 'Dossier not found' }` | **PASS** |
| **Appeal Validation Parity & Persistence** | Node `fetch` `POST /api/appeals` + `GET /api/appeals/himass` | `400` on invalid payload; `201` on valid payload; persisted in `GET` | Invalid payload returned `400`; valid payload returned `201`; `GET /api/appeals/himass` returned `200` (`1` appeal, cleaned afterward) | **PASS** |
| **Frontend Dev Server** | Node `fetch` to `http://localhost:5173/` | `200 OK` | `CLIENT http://localhost:5173/: 200 OK: true` | **PASS** |

---

## 5. Key Engineering Lessons Learned

1. **Wall-Clock Delta + Visibility Resync Guarantees Accurate Timers**: Computing remaining milliseconds from `targetMs - Date.now()` and listening to `visibilitychange` prevents tab-throttling drift without polling more frequently.
2. **Synchronous Derived Validation Eliminates Effect Waterfalls**: Deriving `errors` and `isValid` directly during render inside `AppealForm.jsx` keeps UI feedback instantaneous and eliminates out-of-sync form states.
3. **Full-Stack Parity Requires Matching Constraints End-to-End**: Enforcing identical regexes, dossier existence checks, and active SLA checks in `POST /api/appeals` guarantees invalid or expired submissions are rejected consistently by both client and API.
