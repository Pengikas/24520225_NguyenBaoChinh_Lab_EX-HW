# AI Failure Audit — Lab 06 Homework 1 (`24520225_NguyenBaoChinh_Lab06_HW1`)

This document audits common AI code-generation failure modes for a **React 19 + Express 5 + Mongoose 8 + Signed Upload + Firebase Auth + Pusher** social evidence platform, recording every real discrepancy encountered and fixed in this codebase alongside residual risks requiring production hardening.

---

## 1. Summary Matrix

| ID | AI Failure Mode | Severity | Status | Codebase Reference |
| :--- | :--- | :--- | :--- | :--- |
| **AF-01** | Legacy GridFS & Dead `*.herokuapp.com` Endpoint Hallucination | Critical | **Mitigated & Verified** | `scripts/audit-legacy-debt.mjs`, `server/package.json`, `client/src/lib/api.ts` |
| **AF-02** | Missing `AuthFormSchema` Export & Unnarrowed Zod `SafeParseReturnType` | High | **Observed & Fixed** | `shared/src/contracts.ts`, `client/src/components/PostComposer.tsx` |
| **AF-03** | Missing `vite/client` Type Reference & `tsc -b` + `noEmit: true` Conflict | Medium | **Observed & Fixed** | `client/src/vite-env.d.ts`, `client/package.json` |
| **AF-04** | Placeholder Cloud Credentials Hijacking Local Signer & Pusher Relay | High | **Observed & Fixed** | `.env.example`, `server/src/services/mediaSigner.ts`, `server/src/services/realtime.ts` |
| **AF-05** | React 19 `StrictMode` WebSocket Abort Warning & Pusher Protocol 7 `msg.data` Parsing | Medium | **Observed & Fixed** | `client/src/hooks/usePusherFeedSync.ts`, `server/src/services/realtime.ts` |
| **AF-06** | WCAG 2.2 AA Primary Button Contrast (`#0284c7`) & Missing `<h1>` Hierarchy | Medium | **Observed & Fixed** | `client/src/index.css`, `client/src/App.tsx` |
| **AF-07** | CWD-Dependent Upload Path & Unauthenticated Mutation Bypass | Critical | **Observed & Fixed / Verified** | `server/src/routes/media.ts`, `server/src/index.ts`, `server/src/middleware/auth.ts` |
| **AF-08** | Optimistic Update + Pusher Broadcast Duplicate Post Race Condition | High | **Mitigated & Verified** | `client/src/App.tsx`, `evidence/05_signed_formdata_upload_published.png`, `evidence/07_pusher_realtime_delta_sync.png` |
| **AF-09** | Production Hardening Gaps (Dev Auth/Storage, `multer@1.x`, Bundle Size, Rate Limiting, Magic Bytes, Single-Node Relay) | Medium | **Residual Risk** | `server/package.json`, `server/src/middleware/auth.ts`, `server/src/services/mediaSigner.ts`, `server/src/services/realtime.ts`, `client/vite.config.ts` |

---

## 2. Detailed Analysis of Mitigated & Fixed Failure Modes

### AF-01: Legacy GridFS & Dead `*.herokuapp.com` Endpoint Hallucination
- **Common AI Failure**: Generating outdated MERN tutorials that install `gridfs-stream` or `multer-gridfs-storage`, stream binaries into `GridFSBucket`, or hardcode dead `*.herokuapp.com` API URLs.
- **Implemented Fix**:
  - Zero GridFS packages in `server/package.json`; all uploads use signed direct object upload (`POST /api/v2/media/sign`).
  - All frontend requests target `/api/v2/*` via `VITE_API_BASE_URL` in `client/src/lib/api.ts`.
  - Automated gate `scripts/audit-legacy-debt.mjs` (`npm run audit:legacy`) verified **PASSED** with `0 GridFS references, 0 *.herokuapp.com endpoints` (recorded in `evidence/00_cli_api_verification_log.txt`).

### AF-02: Missing `AuthFormSchema` Export & Unnarrowed Zod `SafeParseReturnType`
- **Issue Observed**:
  - The initial `shared/src/contracts.ts` lacked `AuthFormSchema`, which `client/src/components/AuthModal.tsx` required for email/password validation.
  - Under `"strict": true`, `PostComposer.tsx` referenced `parsed.data!.caption` after checking `if (errors.length > 0 || !file)`, which does not narrow the Zod `SafeParseReturnType` union reliably.
- **Implemented Fix**:
  - Added and exported `AuthFormSchema` / `AuthFormInput` in `shared/src/contracts.ts` (commit `7d835f0`).
  - Tightened the guard in `client/src/components/PostComposer.tsx` to `if (errors.length > 0 || !file || !parsed.success) { setFieldErrors(errors); return; }`, removing unsafe non-null assertions.

### AF-03: Missing `vite/client` Type Reference & `tsc -b` + `noEmit: true` Conflict
- **Issue Observed**:
  - Without `vite/client` ambient types, `import.meta.env` fails strict TypeScript compilation in Vite React projects.
  - Calling `tsc -b && vite build` conflicts with `"noEmit": true` in `client/tsconfig.json`.
- **Implemented Fix**:
  - Created `client/src/vite-env.d.ts` with `/// <reference types="vite/client" />`.
  - Updated `client/package.json` `"build"` script to `"tsc --noEmit && vite build"`, passing with 0 errors.

### AF-04: Placeholder Cloud Credentials Hijacking Local Signer & Pusher Relay
- **Issue Observed**:
  - Draft `.env.example` templates containing non-empty placeholder values (such as `MEDIA_PROVIDER=cloudinary`, `CLOUDINARY_CLOUD_NAME=your_cloud_name`, `PUSHER_APP_ID=your_pusher_app_id`) cause runtime checks like `if (env.CLOUDINARY_CLOUD_NAME && ...)` and `if (env.PUSHER_APP_ID && ...)` to evaluate truthy, bypassing the working local HMAC signer and local Pusher WS relay and failing on dummy keys.
- **Implemented Fix**:
  - Preserved the existing `.env.example` with `MEDIA_PROVIDER=local-signed`, `ALLOW_DEV_BEARER_AUTH=true`, empty cloud credential strings, and `VITE_PUSHER_WS_HOST=127.0.0.1` / `VITE_PUSHER_WS_PORT=5050`.

### AF-05: React 19 `StrictMode` WebSocket Abort Warning & Pusher Protocol 7 `msg.data` Parsing
- **Issue Observed**:
  - React 19 `<StrictMode>` mounts, unmounts, and remounts effects immediately in dev mode; calling `new Pusher(...)` synchronously inside `useEffect` triggers Chrome console warnings when the first handshake is aborted before opening.
  - In Pusher protocol 7 WebSocket frames, `pusher:subscribe` may send `data` as either a JSON string or an already-parsed object.
- **Implemented Fix**:
  - Deferred `new Pusher(...)` creation by one tick (`window.setTimeout(..., 0)`) with a `disposed` flag in `client/src/hooks/usePusherFeedSync.ts`, preserving full cleanup (`clearTimeout`, `unbind_all`, `unsubscribe`, `connection.unbind`, `disconnect`).
  - Updated `server/src/services/realtime.ts` to normalize `const parsedData = typeof msg.data === 'string' ? JSON.parse(msg.data) : msg.data;` before reading `parsedData?.channel`.

### AF-06: WCAG 2.2 AA Primary Button Contrast & Missing `<h1>` Heading Hierarchy
- **Issue Observed**:
  - White text (`#ffffff`) on `--accent-strong: #0284c7` yields ~4.08:1 contrast, below WCAG 2.2 AA's 4.5:1 threshold for normal text.
  - Rendering the navbar brand as `<div className="brand">` leaves the document without a top-level `<h1>` before `<h2>` section headings.
- **Implemented Fix**:
  - Darkened `--accent-strong` to `#0369a1` (~5.9:1 contrast with `#ffffff`) and hover state to `#075985` in `client/src/index.css`.
  - Changed the brand element in `client/src/App.tsx` to `<h1 className="brand" style={{ margin: 0 }}>`.
  - Verified live in Chrome (`evidence/06_wcag_aria_pressed_and_comments.png`): semantic `<article>`, `aria-pressed="true"`, `aria-expanded="true"`, `6/6` images with non-empty `alt`, `0` duplicate IDs, and `0` console errors.

### AF-07: CWD-Dependent Upload Path & Unauthenticated Mutation Bypass
- **Issue Observed**:
  - Using `path.join(process.cwd(), 'uploads')` breaks when the server is launched from the monorepo root instead of `server/`.
  - Leaving mutation routes unguarded allows unauthenticated uploads and database writes.
- **Implemented Fix**:
  - Anchored `UPLOADS_ROOT` using `path.resolve(import.meta.dirname, '../../uploads')` in `server/src/routes/media.ts` and `path.resolve(import.meta.dirname, '../uploads')` in `server/src/index.ts`.
  - Protected all mutation endpoints behind `requireFirebaseAuth`. Verified via both CLI `curl -i` and Chrome UI (`evidence/02_auth_middleware_http_401.png`) that unauthenticated `POST /api/v2/media/sign` and `POST /api/v2/posts` return **`HTTP/1.1 401 Unauthorized`**.

### AF-08: Optimistic Update + Pusher Broadcast Duplicate Post Race Condition
- **Common AI Failure**: Appending the optimistic post locally, then appending the HTTP `POST` response, and appending the Pusher `post:created` event — resulting in 2–3 duplicate cards for the same submission.
- **Implemented Fix**:
  - Generated a unique `clientMutationId` (`mut_${crypto.randomUUID()}`) per submission in `client/src/App.tsx`.
  - Both `handleSubmitPost` reconciliation and `pusherHandlers.onPostCreated` check **both** `p._id === incoming._id` and `p.clientMutationId === incoming.clientMutationId`, updating in place rather than prepending duplicates.
  - Failed uploads roll back the optimistic item cleanly in `catch`.
  - Verified live across two tabs (`evidence/05_signed_formdata_upload_published.png`, `evidence/07_pusher_realtime_delta_sync.png`): `0` duplicates.

---

## 3. Residual Risks & Production Hardening Recommendations (`AF-09`)

1. **Local Dev Auth & Flat Disk Uploads Active by Default (`server/src/middleware/auth.ts`, `server/src/services/mediaSigner.ts`)**:
   - *Current State*: For frictionless local grading without cloud secrets, `ALLOW_DEV_BEARER_AUTH=true` and `MEDIA_PROVIDER=local-signed` are enabled in local `.env` files.
   - *Recommendation*: In production, set `NODE_ENV=production`, `ALLOW_DEV_BEARER_AUTH=false`, configure `FIREBASE_SERVICE_ACCOUNT_JSON` (or `GOOGLE_APPLICATION_CREDENTIALS`), and switch `MEDIA_PROVIDER` to `cloudinary`, `r2`, or `s3`.
2. **`multer@1.4.5-lts.2` Deprecation & Security Advisories (`server/package.json`)**:
   - *Current State*: `npm install` flagged `multer@1.4.5-lts.2` as deprecated (patched in `multer@2.x`), alongside `uuid@9.0.1` and `node-domexception@1.0.0` transitive warnings.
   - *Recommendation*: Upgrade `multer` to `2.x` when keeping the `local-signed` endpoint, or remove `multer` entirely in cloud-only deployments (`r2`/`s3`/`cloudinary`).
3. **Vite Client Bundle Size Warning (`client/vite.config.ts`)**:
   - *Current State*: `vite build` emits a chunk size warning (`dist/assets/index-*.js`: `556.43 kB`, gzip `148.61 kB`) because Firebase SDK and icons bundle eagerly into one chunk.
   - *Recommendation*: Dynamically import `firebase/auth` helpers or configure `build.rollupOptions.output.manualChunks`.
4. **No Rate Limiting on Public/Mutation Routes (`server/src/routes/`)**:
   - *Current State*: Endpoints such as `POST /api/v2/auth/dev-token`, `POST /api/v2/media/sign`, and `POST /api/v2/posts` do not enforce per-IP or per-UID rate limits.
   - *Recommendation*: Add rate-limiting middleware (e.g., `express-rate-limit` backed by Redis) before public deployment.
5. **No Magic-Byte Inspection on Uploaded Buffers (`server/src/routes/media.ts`)**:
   - *Current State*: `local-signed` checks the signed `contentType` field and Zod MIME allowlist, not the binary file header.
   - *Recommendation*: Inspect magic bytes (e.g., `file-type`) before persisting uploaded media in server-side endpoints.
6. **Single-Node In-Memory Local Pusher Relay (`server/src/services/realtime.ts`)**:
   - *Current State*: `localSubscribers` is stored in process memory and only syncs clients connected to the same Node instance.
   - *Recommendation*: Configure Pusher Cloud (`PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`) in production or use a shared Redis pub/sub adapter.
