# Task Decomposition — Lab 06 Homework 1 (`24520225_NguyenBaoChinh_Lab06_HW1`)

Detailed Work Breakdown Structure (WBS) for **`#JusticeForHimassTanVuu` Media Social Platform**, from monorepo initialization through implementation, live verification (`typecheck`, `build`, `audit:legacy`, API v2 HTTP `401`, `FormData` upload, Pusher WS delta-sync, Chrome UI screenshots), and project documentation, mapped to exact local Git commits on `main`.

---

## 1. Phase Overview

| Phase | Scope | Git Commit(s) | Status |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Initialize npm-workspaces monorepo, TS Strict config, Zero Legacy Debt audit script & shared Zod contracts | `8e81235` | Done |
| **Phase 1** | Complete shared `AuthFormSchema` & create workspace directories (`server/`, `client/`, `server/uploads/`, `evidence/`) | `7d835f0` | Done |
| **Phase 2** | Express 5 config, MongoDB connection, Mongoose 8 `Post` & `Story` schemas (`timestamps: true`, `{ createdAt: -1 }`), validation & error middleware | `e07bbac` | Done |
| **Phase 3** | Firebase Admin Bearer auth middleware (`401`), `POST /api/v2/media/sign` signer, Pusher Cloud/local WS relay, `/api/v2/*` routes, seed & server entry | `ff35d58` | Done |
| **Phase 4** | React 19 `createRoot` core, WCAG 2.2 AA stylesheet, Firebase Web Auth, `StoriesCarousel`, `PostCard`, `AuthModal` | `426aafe` | Done |
| **Phase 5** | Typed `/api/v2/*` client with native `FormData` progress upload, `usePusherFeedSync` delta-sync hook, `PostComposer`, `AddStoryModal`, optimistic `App.tsx` | `7322956` | Done |
| **Phase 6** | Install dependencies, run `build` / `typecheck` / `audit:legacy`, live API & Chrome UI verification, commit `package-lock.json` & `evidence/` | `99ce4f2` | Done |
| **Phase 7** | Engineering documentation (`PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md`) | `edac07e`, `67c4623`, `d450498`, *(this commit)* | Done |

---

## 2. Detailed Task Breakdown

### Phase 0 — Monorepo, TypeScript Strict & Shared Zod Contracts (`8e81235`)
- **Task 0.1 — Root Workspace & Hygiene**: Created `.gitignore` (ignoring `node_modules/`, `dist/`, `.env*`, `server/uploads/*`, `.mongodb-data/`), `.env.example` (safe local defaults with `MEDIA_PROVIDER=local-signed`, `ALLOW_DEV_BEARER_AUTH=true`, empty cloud credential slots), and root `package.json` (`workspaces: ["shared", "server", "client"]`).
- **Task 0.2 — Zero Legacy Debt Guardrail**: Created `scripts/audit-legacy-debt.mjs` checking for `gridfs-stream`, `multer-gridfs-storage`, `GridFSBucket`, and `*.herokuapp.com`.
- **Task 0.3 — `@justice/shared` Package**: Created `shared/package.json`, strict `shared/tsconfig.json`, and `shared/src/contracts.ts` defining MIME allowlists, 15 MB size limit, Zod schemas, DTO types, and `PUSHER_EVENTS`.

### Phase 1 — Shared Auth Contract & Directories (`7d835f0`)
- **Task 1.1 — Directory Scaffolding**: Created `server/src/{config,models,middleware,services,routes}`, `client/src/{lib,hooks,components}`, `server/uploads/.gitkeep`, and `evidence/`.
- **Task 1.2 — Add `AuthFormSchema`**: Added and exported `AuthFormSchema` and `AuthFormInput` in `shared/src/contracts.ts` for Firebase Email/Password form validation inside `AuthModal.tsx`.

### Phase 2 — Express 5 & Mongoose 8 Core (`e07bbac`)
- **Task 2.1 — Server Manifest & Strict TS**: Created `server/package.json` (`express@^5.1.0`, `mongoose@^8.13.2`, `firebase-admin`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `cloudinary`, `pusher`, `ws`, `multer`, `helmet`, `cors`, `dotenv`, `zod` — zero GridFS) and `server/tsconfig.json` (`strict: true`, `NodeNext`).
- **Task 2.2 — Env Validation & MongoDB Connection**: Created `server/src/config/env.ts` (Zod-validated `EnvSchema`) and `server/src/config/db.ts` (`connectDatabase()` calling `Post.syncIndexes()` and `Story.syncIndexes()`).
- **Task 2.3 — Mongoose 8 Schemas (`{ createdAt: -1 }`)**: Created `server/src/models/Post.ts` and `server/src/models/Story.ts`, both with `{ timestamps: true }` and explicit `.index({ createdAt: -1 })`.
- **Task 2.4 — Validation & Error Middleware**: Created `server/src/middleware/validate.ts` (`validateBody`) and `server/src/middleware/errorHandler.ts` (`HttpError`, `errorHandler`).

### Phase 3 — Auth Middleware (`401`), `/api/v2/media/sign`, Pusher Relay & Routes (`ff35d58`)
- **Task 3.1 — Authorization Middleware (`server/src/middleware/auth.ts`)**: Implemented `requireFirebaseAuth` (verifies Firebase Admin ID tokens or dev-only HMAC Bearer tokens outside production; returns HTTP `401` on missing/malformed/invalid tokens) and `signDevBearerToken`.
- **Task 3.2 — Signed Direct Upload Service (`server/src/services/mediaSigner.ts`)**: Implemented `createSignedMediaUpload` (120s TTL supporting R2/S3 presigned `PUT`, Cloudinary signed `POST`, and `local-signed` HMAC-SHA256) and `verifyLocalSignedUpload` (`crypto.timingSafeEqual`).
- **Task 3.3 — Pusher Real-Time Service (`server/src/services/realtime.ts`)**: Implemented `publishDeltaEvent` (Pusher Cloud trigger or local broadcast) and `attachLocalPusherRelay` (Pusher-protocol 7 `ws` server parsing both string and object `msg.data`).
- **Task 3.4 — API v2 Routes & Bootstrap**:
  - `server/src/routes/auth.ts`: `GET /me`, `POST /dev-token` (disabled in production).
  - `server/src/routes/media.ts`: `POST /sign` (auth + Zod), `POST /direct-upload` (HMAC-verified flat disk writes anchored to `import.meta.dirname`).
  - `server/src/routes/posts.ts`: `GET /`, `POST /`, `POST /:id/like`, `POST /:id/comments`, `DELETE /:id` (owner check `403`), each publishing Pusher delta events.
  - `server/src/routes/stories.ts`: `GET /`, `POST /` (publishes `story:created`).
  - `server/src/seed.ts` & `server/src/index.ts`: Idempotent seeding, `helmet`, `cors`, static `/uploads`, `GET /api/v2/health` (reporting `postIndexes`), and WS relay attachment.

### Phase 4 — React 19 Core, Auth, Stories Carousel & WCAG 2.2 AA Post Cards (`426aafe`)
- **Task 4.1 — Client Manifest & Strict Core**: Created `client/package.json` (`build: "tsc --noEmit && vite build"`), `client/tsconfig.json`, `client/vite.config.ts`, `client/index.html`, `client/src/vite-env.d.ts`, and `client/src/main.tsx` (React 19 `createRoot` + `StrictMode`).
- **Task 4.2 — WCAG 2.2 AA Stylesheet (`client/src/index.css`)**: Added `.skip-link`, `:focus-visible`, responsive carousel/modal layouts, and raised primary button contrast (`--accent-strong: #0369a1`, hover `#075985`, >= 4.5:1 against `#ffffff`).
- **Task 4.3 — Firebase Auth Client & Context**: Created `client/src/lib/firebase.ts` and `client/src/hooks/useAuth.tsx` supporting Firebase Web Auth and `sessionStorage`-backed dev Bearer sessions.
- **Task 4.4 — Accessible UI Components**:
  - `client/src/components/StoriesCarousel.tsx`: Scrollable carousel + `role="dialog"` lightbox modal with `ArrowLeft`/`ArrowRight`/`Escape` keyboard support.
  - `client/src/components/PostCard.tsx`: Semantic `<article>` keyed by `post._id`, `aria-pressed` Support/Save buttons, `aria-expanded` Comments toggle, Zod-validated comment form, owner-only Delete.
  - `client/src/components/AuthModal.tsx`: Dual-mode sign-in dialog (Firebase or Local Bearer Auth).

### Phase 5 — Native `FormData` Progress Upload, Optimistic Updates & Pusher Delta-Sync (`7322956`)
- **Task 5.1 — Typed API Client (`client/src/lib/api.ts`)**: Built `/api/v2/*` fetch helpers and `uploadMediaWithProgress` using native browser `FormData` (or presigned `PUT`) + `XMLHttpRequest` `xhr.upload.onprogress`.
- **Task 5.2 — Pusher Delta-Sync Hook (`client/src/hooks/usePusherFeedSync.ts`)**: Subscribed to all 5 `PUSHER_EVENTS` with 1-tick deferred initialization (`StrictMode`-safe) and full cleanup (`unbind_all`, `unsubscribe`, `connection.unbind`, `disconnect`).
- **Task 5.3 — Composer, Story Modal & App State**:
  - `client/src/components/PostComposer.tsx`: Zod validation (`MediaSignRequestSchema` + `CreatePostSchema`) with strict narrowing, live preview, and `role="progressbar"`.
  - `client/src/components/AddStoryModal.tsx`: Signed story upload modal.
  - `client/src/App.tsx`: `<h1>` brand heading, `Test 401 Guard` probe, optimistic post insert/reconcile/rollback, dual duplicate prevention (`_id` + `clientMutationId`), optimistic like toggle, comments, and deletion.

### Phase 6 — Build, Audit, Live Verification & Evidence Capture (`99ce4f2`)
- **Task 6.1 — Install, Build, Typecheck & Audit**: `npm install` (433 packages), `npm run build` (0 errors across all 3 workspaces), `npm run typecheck` (0 errors), `npm run audit:legacy` (`PASSED`, 0 violations).
- **Task 6.2 — Runtime Env & Services**: Created gitignored `server/.env` and `client/.env`; launched MongoDB (`27017`), Express 5 (`5050`), and Vite (`5173`).
- **Task 6.3 — API & WebSocket Smoke Tests**: Verified `/api/v2/health`, unauthenticated `401` on `/api/v2/media/sign` & `/api/v2/posts`, authenticated `200` signed upload params, native `FormData` upload (`201`), Zod `400`, post create/like/comment/delete, and full WS delta-sync frame sequence.
- **Task 6.4 — Evidence Report & Screenshots**: Captured screenshots `01`–`08`, CLI log `00_cli_api_verification_log.txt`, and `evidence/EVIDENCE_REPORT.md`, committed together with `package-lock.json` in `99ce4f2`.

### Phase 7 — Engineering Documentation (`edac07e`, `67c4623`, `d450498`, *this commit*)
- **Task 7.1 — `PROJECT_STRUCTURE.md` (`edac07e`)**: Documented monorepo overview, exact installed dependency versions, directory tree, symbol map, and API v2 endpoint table.
- **Task 7.2 — `project-rules.md` (`67c4623`)**: Codified mandatory rules across Zero Legacy Debt, React 19/TS Strict/Zod, WCAG 2.2 AA, signed upload, HTTP `401` auth, Express 5/Mongoose 8, Pusher cleanup, and Git hygiene.
- **Task 7.3 — `AI_FAILURE_AUDIT.md` (`d450498`)**: Audited `AF-01`–`AF-08` (mitigated/fixed failure modes) and `AF-09` (production hardening residual risks).
- **Task 7.4 — `TASK_DECOMPOSITION.md` *(this commit)***: Recorded phase-by-phase WBS and full requirements traceability matrix tied to exact commit hashes and evidence files.

---

## 3. Requirements Traceability Matrix

| # | Homework 1 Requirement | Task ID | Key File(s) & Symbol(s) | Evidence | Commit(s) |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | Modern React 19 Core (`createRoot`, TS Strict, Zod validation) | Task 0.3, 1.2, 4.1, 5.3 | `client/src/main.tsx` (`createRoot`), `shared/src/contracts.ts`, `client/src/components/PostComposer.tsx` | `evidence/03_zod_validation_errors.png`, `evidence/00_cli_api_verification_log.txt` | `8e81235`, `7d835f0`, `426aafe`, `7322956` |
| 2 | Social Evidence Interface (Stories carousel, WCAG 2.2 AA `<button>`, `aria-pressed`, stable `_id`, 0 console errors) | Task 4.2, 4.4, 5.3 | `StoriesCarousel.tsx`, `PostCard.tsx` (`aria-pressed`, `aria-expanded`), `index.css` (`#0369a1`), `App.tsx` (`<h1>`, `key={post._id}`) | `evidence/01_overview_and_pusher_connected.png`, `evidence/04_stories_carousel_modal.png`, `evidence/06_wcag_aria_pressed_and_comments.png` | `426aafe`, `7322956` |
| 3 | Upload Experience (Native `FormData`, real-time progress bar, dynamic optimistic updates) | Task 5.1, 5.3 | `client/src/lib/api.ts` (`uploadMediaWithProgress`), `PostComposer.tsx` (`role="progressbar"`), `App.tsx` (`clientMutationId`) | `evidence/05_signed_formdata_upload_published.png` | `7322956` |
| 4 | Real-Time Synchronization (Pusher delta-sync, automatic cleanup, duplicate prevention) | Task 3.3, 5.2, 5.3 | `server/src/services/realtime.ts` (`attachLocalPusherRelay`, `publishDeltaEvent`), `client/src/hooks/usePusherFeedSync.ts`, `App.tsx` (`pusherHandlers`) | `evidence/07_pusher_realtime_delta_sync.png` | `ff35d58`, `7322956` |
| 5 | Modern Server Architecture (Express 5 + Mongoose 8 `Post` schema, `{ createdAt: -1 }`, `timestamps: true`) | Task 2.1–2.4, 3.4 | `server/src/models/Post.ts`, `server/src/models/Story.ts`, `server/src/config/db.ts`, `server/src/index.ts` (`/api/v2/health`) | `evidence/08_express5_mongoose8_health_indexes.png` | `e07bbac`, `ff35d58` |
| 6 | Secure Direct Upload Route (`POST /api/v2/media/sign` short-lived signed params/URL) | Task 3.2, 3.4 | `server/src/services/mediaSigner.ts` (`createSignedMediaUpload`, `TTL_SECONDS = 120`), `server/src/routes/media.ts` | `evidence/05_signed_formdata_upload_published.png`, `evidence/00_cli_api_verification_log.txt` | `ff35d58` |
| 7 | Authorization Middleware (Firebase v10+ Bearer Token; reject unauthenticated with HTTP `401`) | Task 3.1, 4.3, 4.4 | `server/src/middleware/auth.ts` (`requireFirebaseAuth`), `client/src/lib/firebase.ts`, `client/src/hooks/useAuth.tsx`, `AuthModal.tsx` | `evidence/02_auth_middleware_http_401.png`, `evidence/00_cli_api_verification_log.txt` | `ff35d58`, `426aafe` |
| 8 | Zero Legacy Debt (0 GridFS, 0 `*.herokuapp.com`, v2 contracts & Git commits) | Task 0.2, 6.1, 7.1–7.4 | `scripts/audit-legacy-debt.mjs`, `client/src/lib/api.ts`, `PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md` | `evidence/00_cli_api_verification_log.txt`, `evidence/EVIDENCE_REPORT.md` | `8e81235`, `99ce4f2`, `edac07e`, `67c4623`, `d450498` |
