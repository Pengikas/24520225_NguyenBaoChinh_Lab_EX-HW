# Task Decomposition — Lab 06 Homework 4 (`24520225_NguyenBaoChinh_Lab06_HW4`)

Detailed Work Breakdown Structure (WBS) for **`24520225_NguyenBaoChinh_Lab06_HW4`** (`#JusticeForHimassTanVuu` Media Social Platform extended to satisfy all **3 Homework 4 Code Contract directives**), mapped to exact local Git commits on `main`.

---

## 1. Phase Overview

| Phase | Scope | Git Commit(s) | Status |
| :--- | :--- | :--- | :--- |
| **Phase 0** *(HW1)* | Initialize npm-workspaces monorepo, TS Strict config, Zero Legacy Debt audit script & shared Zod contracts | `8e81235` | Done |
| **Phase 1** *(HW1)* | Complete shared `AuthFormSchema` & create workspace directories | `7d835f0` | Done |
| **Phase 2** *(HW1)* | Express 5 config, MongoDB connection, Mongoose 8 `Post` & `Story` schemas (`timestamps: true`, `{ createdAt: -1 }`), validation & error middleware | `e07bbac` | Done |
| **Phase 3** *(HW1)* | Firebase Admin Bearer auth middleware (`401`), `POST /api/v2/media/sign` signer, Pusher Cloud/local WS relay, `/api/v2/*` routes, seed & server entry | `ff35d58` | Done |
| **Phase 4** *(HW1)* | React 19 `createRoot` core, WCAG 2.2 AA stylesheet, Firebase Web Auth, `StoriesCarousel`, `PostCard`, `AuthModal` | `426aafe` | Done |
| **Phase 5** *(HW1)* | Typed `/api/v2/*` client with native `FormData` progress upload, `usePusherFeedSync` delta-sync hook, `PostComposer`, `AddStoryModal`, optimistic `App.tsx` | `7322956` | Done |
| **Phase 6** *(HW1)* | Install dependencies, run `build` / `typecheck` / `audit:legacy`, live API & Chrome UI verification, commit `package-lock.json` & HW1 `evidence/` | `99ce4f2` | Done |
| **Phase 7** *(HW1)* | Initial HW1 engineering documentation (`PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md`) | `edac07e`, `67c4623`, `d450498`, `49c4222` | Done |
| **Phase 8** *(HW4)* | Backend `verifyFirebaseToken` alias & `POST /sign-cloudinary` (`folder: 'evidence-feed'`, `ttl: 3600`) mounted at `/` and `/api/v2/media` | `1fe115d` | Done |
| **Phase 9** *(HW4)* | Frontend `Post` contract type (`client/src/types/post.ts`), WCAG 2.2 AA `EvidencePostCard.tsx`, and supporting CSS classes | `e827625` | Done |
| **Phase 10** *(HW4)* | Frontend integration (`signCloudinaryUpload` in `api.ts`, navbar probes & card toggle in `App.tsx`), `npm run typecheck`, `npm run audit:legacy` | `b18d136` | Done |
| **Phase 11** *(HW4)* | English Homework 4 documentation suite (`PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md`) | `d80a933`, `2c77350`, `38b935b`, *(this commit)* | Done |
| **Phase 12** *(HW4)* | Live Chrome DevTools verification & 3 unique 1-to-1 screenshots (`hw4_01`–`hw4_03`) | — | Pending *(Chrome remote debugging not enabled)* |

---

## 2. Detailed Task Breakdown

### Inherited Homework 1 Foundation (Phases 0–7: `8e81235`..`49c4222`)
- **Phase 0 (`8e81235`)**: Created root npm-workspaces `package.json`, `.gitignore`, `.env.example`, `scripts/audit-legacy-debt.mjs`, and `@justice/shared` (`shared/src/contracts.ts`).
- **Phase 1 (`7d835f0`)**: Scaffolded `server/` and `client/` directories and exported `AuthFormSchema` in `shared/src/contracts.ts`.
- **Phase 2 (`e07bbac`)**: Configured Express 5, Zod `EnvSchema`, MongoDB `connectDatabase()` with `syncIndexes()`, Mongoose 8 `Post` and `Story` schemas (`timestamps: true`, `.index({ createdAt: -1 })`), `validateBody()`, and centralized `errorHandler`.
- **Phase 3 (`ff35d58`)**: Built `requireFirebaseAuth` (HTTP `401`), `createSignedMediaUpload` (120s TTL), `attachLocalPusherRelay` / `publishDeltaEvent`, `/api/v2/*` routers (`auth`, `media`, `posts`, `stories`), `seed.ts`, and `index.ts`.
- **Phase 4 (`426aafe`)**: Built React 19 `createRoot` + `StrictMode` client, WCAG 2.2 AA `index.css` (`--accent-strong: #0369a1`), `firebase.ts`, `useAuth.tsx`, `StoriesCarousel.tsx`, `PostCard.tsx`, and `AuthModal.tsx`.
- **Phase 5 (`7322956`)**: Built typed `/api/v2/*` `api.ts` (`XMLHttpRequest` + native `FormData` progress upload), `usePusherFeedSync.ts` (`StrictMode`-safe init & cleanup), `PostComposer.tsx`, `AddStoryModal.tsx`, and optimistic `App.tsx`.
- **Phase 6 (`99ce4f2`)**: Verified HW1 build, typecheck, legacy audit, API v2 endpoints, WebSocket delta-sync, and captured HW1 `evidence/00`–`08` + `EVIDENCE_REPORT.md`.
- **Phase 7 (`edac07e`, `67c4623`, `d450498`, `49c4222`)**: Authored initial HW1 documentation files.

### Phase 8 — Backend Code Contract: `verifyFirebaseToken` & `POST /sign-cloudinary` (`1fe115d`)
- **Task 8.1 — Export `verifyFirebaseToken` Alias**: Appended `export const verifyFirebaseToken = requireFirebaseAuth;` in `server/src/middleware/auth.ts` to match the Homework 4 Code Contract exactly while reusing full Firebase Admin / dev-guard validation and HTTP `401` rejection.
- **Task 8.2 — Create `server/src/routes/cloudinarySign.ts`**:
  - Defined `STRICT_EPHEMERAL_TTL_SECONDS = 3600` (1 hour).
  - Implemented `POST /sign-cloudinary` guarded by `verifyFirebaseToken` (HTTP `401` on missing/malformed/invalid tokens).
  - Hardcoded `folder = 'evidence-feed'` and generated the signature via `cloudinary.utils.api_sign_request({ timestamp, folder }, apiSecret)` using `CLOUDINARY_API_SECRET` with `env.LOCAL_SIGNING_SECRET` fallback for local dev.
  - Returns HTTP `200` JSON with `{ signature, timestamp, folder, apiKey, cloudName, ttl: 3600, expiresAt }`.
- **Task 8.3 — Mount Router in `server/src/index.ts`**: Imported `cloudinarySignRouter` and mounted it at both `/` (`POST /sign-cloudinary`) and `/api/v2/media` (`POST /api/v2/media/sign-cloudinary`).
- **Verification**: `npm --workspace server run typecheck` exited `0` (`0` errors).

### Phase 9 — Frontend Code Contract: `Post` Type & `EvidencePostCard` (`e827625`)
- **Task 9.1 — Create `client/src/types/post.ts`**: Defined and exported the `Post` interface (`_id`, `username`, `mediaUrl`, `caption`, `mediaAlt?`, `createdAt`).
- **Task 9.2 — Create `client/src/components/EvidencePostCard.tsx`**: Built `EvidencePostCard: React.FC<PostCardProps>` with strict WCAG 2.2 AA semantics (`<article className="evidence-card" aria-labelledby={...}>`, `<header className="flex justify-between">`, matching `<h3>`, `<time dateTime={post.createdAt}>`, `<img loading="lazy" className="media-preview" alt={post.mediaAlt || post.caption} />`, caption `<p>`, and `<button type="button" aria-pressed={verified}>` toggling `"Verify Evidence"` / `"Evidence Verified"`), with zero `console.log`/`console.warn`.
- **Task 9.3 — Add Contract Styles in `client/src/index.css`**: Appended `.flex`, `.justify-between`, `.evidence-card`, and `.media-preview` styles matching the dark-mode design tokens.
- **Verification**: `npm --workspace client run typecheck` exited `0` (`0` errors).

### Phase 10 — Client Integration: `/sign-cloudinary` Probe & Card Toggle (`b18d136`)
- **Task 10.1 — Add `signCloudinaryUpload()` in `client/src/lib/api.ts`**: Added `CloudinarySignContractResponse` interface and `signCloudinaryUpload(token: string | null)` issuing `POST /sign-cloudinary`.
- **Task 10.2 — Wire Probes & Toggle in `client/src/App.tsx`**:
  - Added `cloudinaryContract` and `useContractCard` state hooks.
  - Added `handleSignCloudinaryContract()` calling `signCloudinaryUpload(token)` and displaying either the HTTP `401` rejection banner or the HTTP `200 OK — Ephemeral TTL = 3600s` formatted JSON box (`role="status"`, `aria-live="polite"`).
  - Added navbar buttons `"Sign Cloudinary (TTL 3600s)"` and `"Card: Full PostCard"` / `"Card: EvidencePostCard"` (`aria-pressed={useContractCard}`).
  - Conditionally rendered `<EvidencePostCard>` vs `<PostCard>` inside `posts.map(...)`.
- **Verification**: `npm run typecheck` exited `0` across all 3 workspaces (`@justice/shared`, `@justice/server`, `@justice/client`) and `npm run audit:legacy` printed `PASSED: 0 GridFS references, 0 *.herokuapp.com endpoints.`

### Phase 11 — English Homework 4 Documentation Suite (`d80a933`, `2c77350`, `38b935b`, *this commit*)
- **Task 11.1 — `PROJECT_STRUCTURE.md` (`d80a933`)**: Updated in English to document the full HW4 architecture, installed versions, directory tree, symbols, and endpoints including `POST /sign-cloudinary` and `EvidencePostCard`.
- **Task 11.2 — `project-rules.md` (`2c77350`)**: Updated in English with mandatory HW4 Code Contract rules (Zero-Trust `verifyFirebaseToken` HTTP `401`, 3600s TTL, `'evidence-feed'` scoping, `EvidencePostCard` WCAG 2.2 AA markup, and 1-to-1 evidence integrity).
- **Task 11.3 — `AI_FAILURE_AUDIT.md` (`38b935b`)**: Updated in English covering inherited mitigations (`AF-01`–`AF-08`), HW4 failure modes (`AF-09`–`AF-12`), and residual risks (`AF-13`).
- **Task 11.4 — `TASK_DECOMPOSITION.md` *(this commit)***: Recorded HW1 + HW4 phase WBS and Code Contract traceability matrix mapped to exact commit hashes.

### Phase 12 — Pending Live Browser Verification & 1-to-1 Screenshots
- Local runtime stack startup was confirmed earlier: MongoDB (`127.0.0.1:27017`), Express 5 (`http://localhost:5050`), and Vite (`http://localhost:5173`).
- Automated Chrome screenshot capture for the 3 unique HW4 evidence images could not run because `DevToolsActivePort` was absent (`/Users/chinh/Library/Application Support/Google/Chrome/DevToolsActivePort`). Once `chrome://inspect/#remote-debugging` is enabled, capture and commit:
  - `evidence/hw4_01_zero_trust_401_token_validation.png`
  - `evidence/hw4_02_ephemeral_ttl_3600_signature.png`
  - `evidence/hw4_03_wcag_evidence_post_card_a11y.png`

---

## 3. Homework 4 Code Contract Traceability Matrix

| # | HW4 Directive / Inherited Requirement | Key File(s) & Symbol(s) | Status | Commit(s) |
| :---: | :--- | :--- | :--- | :--- |
| **HW4-1** | Zero-Trust Token Validation (`verifyFirebaseToken`, HTTP `401`) | `server/src/middleware/auth.ts` (`verifyFirebaseToken`), `server/src/routes/cloudinarySign.ts` | Implemented & Typechecked *(screenshot `hw4_01` pending)* | `1fe115d`, `b18d136` |
| **HW4-2** | Strict Ephemeral TTL (`POST /sign-cloudinary`, `folder: 'evidence-feed'`, `ttl: 3600`) | `server/src/routes/cloudinarySign.ts` (`STRICT_EPHEMERAL_TTL_SECONDS = 3600`), `server/src/index.ts`, `client/src/lib/api.ts` (`signCloudinaryUpload`), `client/src/App.tsx` | Implemented & Typechecked *(screenshot `hw4_02` pending)* | `1fe115d`, `b18d136` |
| **HW4-3** | WCAG 2.2 AA `EvidencePostCard` (`<article>`, `<time>`, `<img loading="lazy">`, `<button aria-pressed>`, 0 console warnings) | `client/src/types/post.ts` (`Post`), `client/src/components/EvidencePostCard.tsx`, `client/src/index.css`, `client/src/App.tsx` | Implemented & Typechecked *(screenshot `hw4_03` pending)* | `e827625`, `b18d136` |
| **HW1-1** | Modern React 19 Core (`createRoot`, TS Strict, Zod) | `client/src/main.tsx`, `shared/src/contracts.ts`, `PostComposer.tsx` | Done (`evidence/03_zod_validation_errors.png`) | `8e81235`, `7d835f0`, `426aafe`, `7322956` |
| **HW1-2** | Stories Carousel & Full WCAG `PostCard` | `StoriesCarousel.tsx`, `PostCard.tsx`, `index.css`, `App.tsx` | Done (`evidence/01`, `04`, `06`) | `426aafe`, `7322956` |
| **HW1-3** | Native `FormData` Progress Upload & Optimistic Reconciliation | `client/src/lib/api.ts` (`uploadMediaWithProgress`), `App.tsx` (`clientMutationId`) | Done (`evidence/05_signed_formdata_upload_published.png`) | `7322956` |
| **HW1-4** | Pusher Delta-Sync, Cleanup & Duplicate Prevention | `server/src/services/realtime.ts`, `client/src/hooks/usePusherFeedSync.ts`, `App.tsx` | Done (`evidence/07_pusher_realtime_delta_sync.png`) | `ff35d58`, `7322956` |
| **HW1-5** | Express 5 + Mongoose 8 (`{ createdAt: -1 }`, `timestamps: true`) | `server/src/models/Post.ts`, `Story.ts`, `config/db.ts`, `index.ts` | Done (`evidence/08_express5_mongoose8_health_indexes.png`) | `e07bbac`, `ff35d58` |
| **HW1-6** | Zero Legacy Debt & Documentation Suite | `scripts/audit-legacy-debt.mjs`, `PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md` | Done (`npm run audit:legacy` passed) | `8e81235`, `d80a933`, `2c77350`, `38b935b` |
