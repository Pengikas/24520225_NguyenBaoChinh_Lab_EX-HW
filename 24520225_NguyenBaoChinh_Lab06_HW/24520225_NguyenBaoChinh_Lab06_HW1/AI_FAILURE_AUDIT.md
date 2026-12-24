# AI Failure Audit — Lab 06 Homework 1 (`24520225_NguyenBaoChinh_Lab06_HW1`)

This document audits common AI code-generation failure modes for a **React 19 + Express 5 + Mongoose 8 + Signed Upload + Firebase Auth + Pusher** social evidence platform (15% rubric weight). Every audited entry follows the mandatory **4-part post-mortem contract** (Slides 18 & 29): **(1) Prompt issued**, **(2) Faulty AI output**, **(3) Architectural root-cause explanation**, and **(4) Verified manual fix applied**.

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

## 2. Detailed 4-Part Post-Mortem Analysis (`AF-01`–`AF-08`)

### AF-01: Legacy GridFS & Dead `*.herokuapp.com` Endpoint Hallucination
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Build an Express + MongoDB image upload backend and React API client for `#JusticeForHimassTanVuu` social posts."*
- **(2) Faulty AI output**:
  ```ts
  import { GridFsStorage } from 'multer-gridfs-storage';
  const API_BASE = 'https://mern-social-demo.herokuapp.com/api';
  ```
- **(3) Architectural root-cause explanation**: Outdated MERN training tutorials default to deprecated `gridfs-stream` / `multer-gridfs-storage` (bloating MongoDB RAM and failing on Driver v6+) and dead free-tier `*.herokuapp.com` URLs instead of presigned direct object storage and configurable `/api/v2/*` endpoints.
- **(4) Verified manual fix applied (`8e81235`, `ff35d58`, `7322956`)**: Removed all GridFS dependencies from `server/package.json`, implemented short-lived signed direct upload at `POST /api/v2/media/sign`, configured `VITE_API_BASE_URL` in `client/src/lib/api.ts`, and added `scripts/audit-legacy-debt.mjs` (`npm run audit:legacy` passed with `0 GridFS references, 0 *.herokuapp.com endpoints`, see `evidence/00_cli_api_verification_log.txt`).

### AF-02: Missing `AuthFormSchema` Export & Unnarrowed Zod `SafeParseReturnType`
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Add shared Zod contracts for auth, posts, and stories across `@justice/shared` and validate the `PostComposer` form under TypeScript `strict: true`."*
- **(2) Faulty AI output**:
  ```ts
  // shared/src/contracts.ts omitted AuthFormSchema export
  if (errors.length > 0 || !file) {
    setFieldErrors(errors);
    return;
  }
  await onSubmitPost({ file, caption: parsed.data!.caption, ... });
  ```
- **(3) Architectural root-cause explanation**: The initial shared contract file omitted `AuthFormSchema` imported by `AuthModal.tsx`, and checking `errors.length > 0` does not narrow Zod's discriminated union `SafeParseReturnType`, relying on an unsafe non-null assertion `parsed.data!`.
- **(4) Verified manual fix applied (`7d835f0`, `7322956`)**: Added and exported `AuthFormSchema` in `shared/src/contracts.ts`, narrowed `PostComposer.tsx` explicitly with `if (errors.length > 0 || !file || !parsed.success) { setFieldErrors(errors); return; }`, and verified `npm run typecheck` passes with `0` errors.

### AF-03: Missing `vite/client` Type Reference & `tsc -b` + `noEmit: true` Conflict
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Configure Vite + React 19 client package scripts and strict `tsconfig.json` reading `import.meta.env.VITE_*`."*
- **(2) Faulty AI output**:
  ```json
  "scripts": { "build": "tsc -b && vite build" }
  // Missing src/vite-env.d.ts while tsconfig.json sets "noEmit": true
  ```
- **(3) Architectural root-cause explanation**: Without `vite/client` ambient declarations, TypeScript rejects `import.meta.env`, and `tsc -b` expects project-reference build emit rather than `"noEmit": true`.
- **(4) Verified manual fix applied (`426aafe`)**: Added `client/src/vite-env.d.ts` (`/// <reference types="vite/client" />`) and updated `client/package.json` `"build"` to `"tsc --noEmit && vite build"`. Verified clean strict typecheck and Vite build.

### AF-04: Placeholder Cloud Credentials Hijacking Local Signer & Pusher Relay
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Create `.env.example` supporting Cloudinary, Cloudflare R2, AWS S3, Pusher Cloud, and local development mode."*
- **(2) Faulty AI output**:
  ```env
  MEDIA_PROVIDER=cloudinary
  CLOUDINARY_CLOUD_NAME=your_cloud_name
  PUSHER_APP_ID=your_pusher_app_id
  ```
- **(3) Architectural root-cause explanation**: Non-empty placeholder strings evaluate truthy in runtime checks (`if (env.CLOUDINARY_CLOUD_NAME && ...)` / `if (env.PUSHER_APP_ID && ...)`), bypassing the working local HMAC signer and local Pusher WebSocket relay and failing against invalid dummy credentials.
- **(4) Verified manual fix applied (`8e81235`)**: Configured `.env.example` with `MEDIA_PROVIDER=local-signed`, `ALLOW_DEV_BEARER_AUTH=true`, empty cloud credential strings, and `VITE_PUSHER_WS_HOST=127.0.0.1` / `VITE_PUSHER_WS_PORT=5050`. Verified live uploads (`evidence/05_signed_formdata_upload_published.png`) and live WS relay (`evidence/07_pusher_realtime_delta_sync.png`).

### AF-05: React 19 `StrictMode` WebSocket Abort Warning & Pusher Protocol 7 `msg.data` Parsing
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Implement a `usePusherFeedSync` React 19 hook with cleanup and a local Pusher-protocol WebSocket relay in Express 5."*
- **(2) Faulty AI output**:
  ```ts
  useEffect(() => {
    const pusher = new Pusher(key, opts); // synchronously aborted by StrictMode double-mount
    // server: const ch = msg.data.channel; // crashes when msg.data is a JSON string
  }, [handlers]);
  ```
- **(3) Architectural root-cause explanation**: React 19 `<StrictMode>` immediately unmounts and remounts effects in dev, aborting synchronous WebSocket handshakes and emitting console warnings. In Pusher protocol 7, `msg.data` may arrive either as a JSON-encoded string or as a parsed object.
- **(4) Verified manual fix applied (`ff35d58`, `7322956`)**: Deferred `new Pusher(...)` initialization by one tick (`window.setTimeout(..., 0)`) with a `disposed` guard and full cleanup (`clearTimeout`, `unbind_all`, `unsubscribe`, `connection.unbind`, `disconnect`) in `client/src/hooks/usePusherFeedSync.ts`; normalized `msg.data` parsing in `server/src/services/realtime.ts`. Verified `0` console errors in Chrome.

### AF-06: WCAG 2.2 AA Primary Button Contrast & Missing `<h1>` Heading Hierarchy
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Style the dark-mode navbar and primary buttons to meet WCAG 2.2 AA contrast and semantic heading rules."*
- **(2) Faulty AI output**:
  ```css
  --accent-strong: #0284c7; /* #fff on #0284c7 is ~4.08:1 (< 4.5:1 AA) */
  ```
  ```tsx
  <div className="brand">#JusticeForHimassTanVuu</div> {/* no top-level <h1> */}
  ```
- **(3) Architectural root-cause explanation**: Standard sky-blue button fills fall below WCAG 2.2 AA's 4.5:1 normal-text threshold with white labels, and using a `<div>` for the main title skips level `<h1>` before `<h2>` section headings.
- **(4) Verified manual fix applied (`426aafe`, `7322956`)**: Darkened `--accent-strong` to `#0369a1` (~5.9:1 with `#ffffff`) in `client/src/index.css` and changed the navbar brand to `<h1 className="brand">` in `client/src/App.tsx`. Verified live in Chrome (`evidence/06_wcag_aria_pressed_and_comments.png`): semantic `<article>`, `aria-pressed="true"`, `aria-expanded="true"`, `6/6` images with `alt`, `0` console errors.

### AF-07: CWD-Dependent Upload Path & Unauthenticated Mutation Bypass
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Serve local signed uploads from `uploads/` and protect mutation endpoints in Express 5."*
- **(2) Faulty AI output**:
  ```ts
  const destPath = path.join(process.cwd(), 'uploads', safeRelPath);
  postsRouter.post('/', validateBody(CreatePostSchema), handler); // missing auth middleware
  ```
- **(3) Architectural root-cause explanation**: `process.cwd()` shifts when the server starts from the monorepo root instead of `server/`, breaking static file serving and upload writes. Omitting auth middleware allows anonymous database writes and signature minting.
- **(4) Verified manual fix applied (`ff35d58`)**: Anchored `UPLOADS_ROOT` via `import.meta.dirname` in `server/src/routes/media.ts` and `server/src/index.ts`, and guarded all mutation routes behind `requireFirebaseAuth`. Verified `POST /api/v2/media/sign` and `POST /api/v2/posts` return **`HTTP/1.1 401 Unauthorized`** without a Bearer token (`evidence/02_auth_middleware_http_401.png`, `evidence/00_cli_api_verification_log.txt`).

### AF-08: Optimistic Update + Pusher Broadcast Duplicate Post Race Condition
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Add optimistic UI insertion when publishing a post and prepend incoming Pusher `post:created` events."*
- **(2) Faulty AI output**:
  ```ts
  setPosts((prev) => [optimisticPost, ...prev]);
  channel.bind('post:created', (doc) => setPosts((prev) => [doc, ...prev])); // duplicates card!
  ```
- **(3) Architectural root-cause explanation**: Blindly prepending the optimistic card, HTTP response, and Pusher WebSocket broadcast without a shared correlation ID produces 2–3 duplicate cards for the same submission and risks leaving stuck items on failure.
- **(4) Verified manual fix applied (`7322956`)**: Attached a unique `clientMutationId` (`mut_${crypto.randomUUID()}`) per submission in `client/src/App.tsx`; both reconciliation and `pusherHandlers.onPostCreated` deduplicate on `_id` **and** `clientMutationId` (replacing in place), with rollback on error. Verified across 2 tabs (`evidence/05_signed_formdata_upload_published.png`, `evidence/07_pusher_realtime_delta_sync.png`): `0` duplicates.

---

## 3. Residual Risks & Production Hardening Recommendations (`AF-09`)

1. **Local Dev Auth & Flat Disk Uploads Active by Default (`server/src/middleware/auth.ts`, `server/src/services/mediaSigner.ts`)**:
   - *Current State*: `ALLOW_DEV_BEARER_AUTH=true` and `MEDIA_PROVIDER=local-signed` are enabled for local grading without cloud secrets.
   - *Recommendation*: In production, set `NODE_ENV=production`, `ALLOW_DEV_BEARER_AUTH=false`, configure real Firebase Admin credentials, and switch `MEDIA_PROVIDER` to `cloudinary`, `r2`, or `s3`.
2. **`multer@1.4.5-lts.2` Deprecation & Security Advisories (`server/package.json`)**:
   - *Current State*: `multer@1.4.5-lts.2` is flagged deprecated (patched in `multer >= 2.3.0`, `GHSA-qvfw-j98x-7q72`).
   - *Recommendation*: Upgrade `multer` to `>= 2.3.0` when keeping `local-signed`, or remove it in cloud-only deployments.
3. **Vite Client Bundle Size Warning (`client/vite.config.ts`)**:
   - *Current State*: `dist/assets/index-*.js` is `556.43 kB` (gzip `148.61 kB`).
   - *Recommendation*: Lazy-load `firebase/auth` helpers or configure `build.rollupOptions.output.manualChunks`.
4. **No Rate Limiting on Public/Mutation Routes (`server/src/routes/`)**:
   - *Recommendation*: Add per-IP / per-UID rate-limiting middleware before public deployment.
5. **No Magic-Byte Inspection on Uploaded Buffers (`server/src/routes/media.ts`)**:
   - *Recommendation*: Validate binary file headers (e.g., `file-type`) before writing server-side uploads.
6. **Single-Node In-Memory Local Pusher Relay (`server/src/services/realtime.ts`)**:
   - *Recommendation*: Use Pusher Cloud or a Redis pub/sub adapter in multi-instance production deployments.
