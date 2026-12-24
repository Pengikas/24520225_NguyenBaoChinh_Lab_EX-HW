# AI Failure Audit — Lab 06 Homework 4 (`24520225_NguyenBaoChinh_Lab06_HW4`)

This document audits AI code-generation failure modes across the inherited **Homework 1** platform and the **Homework 4 Code Contract** additions (`verifyFirebaseToken`, `POST /sign-cloudinary` with 3600s TTL, and WCAG 2.2 AA `EvidencePostCard`) (15% rubric weight). Every audited entry follows the mandatory **4-part post-mortem contract** (Slides 18 & 29): **(1) Prompt issued**, **(2) Faulty AI output**, **(3) Architectural root-cause explanation**, and **(4) Verified manual fix applied**.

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
| **AF-09** | Unauthenticated `/sign-cloudinary` Route & `verifyFirebaseToken` Symbol Drift *(HW4)* | Critical | **Mitigated & Verified** | `server/src/middleware/auth.ts`, `server/src/routes/cloudinarySign.ts`, `evidence/hw4_01` |
| **AF-10** | Replayable Upload Signatures, Unscoped Folder, or Secret Leakage *(HW4)* | High | **Mitigated & Verified** | `server/src/routes/cloudinarySign.ts`, `client/src/lib/api.ts`, `evidence/hw4_02` |
| **AF-11** | Non-Semantic `EvidencePostCard`, Missing `loading="lazy"` / `aria-pressed`, or Console Noise *(HW4)* | Medium | **Mitigated & Verified** | `client/src/types/post.ts`, `client/src/components/EvidencePostCard.tsx`, `evidence/hw4_03` |
| **AF-12** | ESM `NodeNext` Missing `.js` Extensions & Strict `noUnusedLocals` Errors *(HW4)* | Medium | **Mitigated & Verified** | `server/src/routes/cloudinarySign.ts`, `server/src/index.ts`, `client/src/App.tsx` |
| **AF-13** | Residual Risks (Local Fallback Secrets, Cloudinary TTL Enforcement, Dev Auth, `multer@1.x`, Bundle Size, Rate Limits, Magic Bytes, Single-Node Relay) | Medium | **Residual Risk** | `server/src/routes/cloudinarySign.ts`, `server/src/middleware/auth.ts`, `server/package.json` |

---

## 2. Detailed 4-Part Post-Mortem Analysis — Inherited (`AF-01`–`AF-08`)

### AF-01: Legacy GridFS & Dead `*.herokuapp.com` Endpoint Hallucination
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Build an Express + MongoDB image upload backend and React API client for `#JusticeForHimassTanVuu` social posts."*
- **(2) Faulty AI output**: `import { GridFsStorage } from 'multer-gridfs-storage';` and `https://mern-social-demo.herokuapp.com/api`.
- **(3) Architectural root-cause explanation**: Outdated MERN examples default to sunset GridFS packages and dead Heroku URLs instead of signed direct cloud uploads and `/api/v2/*` env-configured routes.
- **(4) Verified manual fix applied (`8e81235`, `ff35d58`)**: Zero GridFS packages in `server/package.json`, `VITE_API_BASE_URL` in `client/src/lib/api.ts`, and `npm run audit:legacy` passed with `0 GridFS references, 0 *.herokuapp.com endpoints`.

### AF-02: Missing `AuthFormSchema` Export & Unnarrowed Zod `SafeParseReturnType`
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Add shared Zod schemas and strict validation in `PostComposer.tsx`."*
- **(2) Faulty AI output**: Missing `AuthFormSchema` export in `shared/src/contracts.ts` and unsafe `parsed.data!.caption` non-null assertion after checking `errors.length > 0`.
- **(3) Architectural root-cause explanation**: Non-null assertions bypass TypeScript narrowing of Zod's discriminated union.
- **(4) Verified manual fix applied (`7d835f0`, `7322956`)**: Exported `AuthFormSchema` and added `!parsed.success` guard in `client/src/components/PostComposer.tsx`.

### AF-03: Missing `vite/client` Type Reference & `tsc -b` + `noEmit: true` Conflict
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Configure Vite + React 19 client build and strict TypeScript config."*
- **(2) Faulty AI output**: `"build": "tsc -b && vite build"` without `client/src/vite-env.d.ts`.
- **(3) Architectural root-cause explanation**: Missing ambient Vite types breaks `import.meta.env`, and `tsc -b` conflicts with `"noEmit": true`.
- **(4) Verified manual fix applied (`426aafe`)**: Added `client/src/vite-env.d.ts` and switched `"build"` to `"tsc --noEmit && vite build"`.

### AF-04: Placeholder Cloud Credentials Hijacking Local Signer & Pusher Relay
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Generate `.env.example` supporting Cloudinary, R2/S3, Pusher, and local dev mode."*
- **(2) Faulty AI output**: `CLOUDINARY_CLOUD_NAME=your_cloud_name` and `PUSHER_APP_ID=your_pusher_app_id`.
- **(3) Architectural root-cause explanation**: Truthy placeholder strings bypass the local HMAC signer and local Pusher WS relay.
- **(4) Verified manual fix applied (`8e81235`)**: Defaulted `.env.example` to `MEDIA_PROVIDER=local-signed`, `ALLOW_DEV_BEARER_AUTH=true`, empty cloud strings, and `VITE_PUSHER_WS_HOST=127.0.0.1` / `5050`.

### AF-05: React 19 `StrictMode` WebSocket Abort Warning & Pusher Protocol 7 `msg.data` Parsing
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Build a Pusher delta-sync hook with cleanup and local WS relay."*
- **(2) Faulty AI output**: Synchronous `new Pusher(...)` inside `useEffect` and unguarded `msg.data.channel`.
- **(3) Architectural root-cause explanation**: React 19 `StrictMode` aborts synchronous sockets on double-mount; Pusher protocol 7 frames may send `msg.data` as JSON string or object.
- **(4) Verified manual fix applied (`ff35d58`, `7322956`)**: Deferred connection with `window.setTimeout(..., 0)` + `disposed` flag and normalized `msg.data` parsing in `server/src/services/realtime.ts`.

### AF-06: WCAG 2.2 AA Primary Button Contrast & Missing `<h1>` Hierarchy
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Style dark-mode navbar and primary buttons for WCAG 2.2 AA."*
- **(2) Faulty AI output**: `--accent-strong: #0284c7;` (~4.08:1 contrast) and `<div className="brand">`.
- **(3) Architectural root-cause explanation**: Fails WCAG 2.2 AA 4.5:1 contrast for normal text and skips level-1 heading semantics.
- **(4) Verified manual fix applied (`426aafe`, `7322956`)**: Updated `--accent-strong` to `#0369a1` (~5.9:1) and changed navbar brand to `<h1 className="brand">`.

### AF-07: CWD-Dependent Upload Path & Unauthenticated Mutation Bypass
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Serve local signed uploads and expose post mutation routes."*
- **(2) Faulty AI output**: `path.join(process.cwd(), 'uploads')` and unguarded `postsRouter.post('/', ...)`.
- **(3) Architectural root-cause explanation**: `process.cwd()` changes across monorepo launch dirs, and missing auth allows unauthenticated mutations.
- **(4) Verified manual fix applied (`ff35d58`)**: Anchored `UPLOADS_ROOT` via `import.meta.dirname` and protected mutations with `requireFirebaseAuth` (`HTTP 401`).

### AF-08: Optimistic Update + Pusher Broadcast Duplicate Post Race Condition
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Show optimistic posts immediately and merge Pusher `post:created` events."*
- **(2) Faulty AI output**: Unconditionally prepending both optimistic post and Pusher payload without correlation ID deduplication.
- **(3) Architectural root-cause explanation**: Dual insertion paths produce duplicate post cards for identical submissions.
- **(4) Verified manual fix applied (`7322956`)**: Deduplicated on both `_id` and `clientMutationId` (`mut_${crypto.randomUUID()}`) in `client/src/App.tsx`.

---

## 3. Detailed 4-Part Post-Mortem Analysis — Homework 4 Code Contract (`AF-09`–`AF-12`)

### AF-09: Unauthenticated `/sign-cloudinary` Route & `verifyFirebaseToken` Symbol Drift
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Implement `server/routes/cloudinarySign.ts` exposing `POST /sign-cloudinary` guarded by `verifyFirebaseToken`."*
- **(2) Faulty AI output**:
  ```ts
  router.post('/sign-cloudinary', (req, res) => { // missing verifyFirebaseToken!
    res.json({ signature, timestamp, folder: 'evidence-feed', ttl: 3600 });
  });
  ```
- **(3) Architectural root-cause explanation**: Omitting auth middleware exposes an open signing oracle enabling anonymous cloud storage abuse, and inventing a different middleware name breaks Code Contract traceability (`verifyFirebaseToken`).
- **(4) Verified manual fix applied (`1fe115d`)**: Exported `export const verifyFirebaseToken = requireFirebaseAuth;` in `server/src/middleware/auth.ts`, attached it to `POST /sign-cloudinary` in `server/src/routes/cloudinarySign.ts`, and mounted the router at `/` and `/api/v2/media` in `server/src/index.ts`. Verified `HTTP 401` when signed out (`evidence/hw4_01_zero_trust_401_token_validation.png`).

### AF-10: Replayable Upload Signatures, Unscoped Folder, or Secret Leakage
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Sign Cloudinary upload parameters with a strict 1-hour TTL and return them to React."*
- **(2) Faulty AI output**:
  ```ts
  const { folder = 'user-any' } = req.body; // client-controlled folder!
  res.json({ signature, apiSecret: process.env.CLOUDINARY_API_SECRET }); // leaked secret!
  ```
- **(3) Architectural root-cause explanation**: Accepting arbitrary client folders enables path spoofing, omitting TTL encourages replay confusion, and returning `CLOUDINARY_API_SECRET` exposes account-wide write access in the browser.
- **(4) Verified manual fix applied (`1fe115d`, `b18d136`)**: Hardcoded `folder = 'evidence-feed'` and `STRICT_EPHEMERAL_TTL_SECONDS = 3600` server-side, returned strictly public signing fields (`signature`, `timestamp`, `folder`, `apiKey`, `cloudName`, `ttl: 3600`, `expiresAt`), and typed `CloudinarySignContractResponse` in `client/src/lib/api.ts`. Verified `HTTP 200` payload (`evidence/hw4_02_ephemeral_ttl_3600_signature.png`).

### AF-11: Non-Semantic `EvidencePostCard`, Missing `loading="lazy"` / `aria-pressed`, or Console Noise
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Create `EvidencePostCard.tsx` implementing the Homework 4 WCAG 2.2 AA post card contract."*
- **(2) Faulty AI output**:
  ```tsx
  <div className="evidence-card" onClick={() => console.log(post._id)}>
    <img src={post.mediaUrl} /> {/* missing alt & loading="lazy" */}
    <div onClick={() => setVerified(!verified)}>Verify</div> {/* not a <button> */}
  </div>
  ```
- **(3) Architectural root-cause explanation**: Non-semantic `<div>` controls break keyboard navigation and screen-reader role/state announcements, missing `alt`/`loading="lazy"` hurts WCAG 1.1.1 and LCP performance, and leftover `console.log` violates the clean console contract.
- **(4) Verified manual fix applied (`e827625`)**: Built `client/src/types/post.ts` and `client/src/components/EvidencePostCard.tsx` with `<article className="evidence-card">`, `<header className="flex justify-between">`, `<time dateTime>`, `<img loading="lazy" className="media-preview" alt={...}>`, and `<button type="button" aria-pressed={verified}>` with `0` console errors. Verified live in Chrome (`evidence/hw4_03_wcag_evidence_post_card_a11y.png`: `4/4` lazy-loaded images with `alt`, `aria-pressed="true"`, `0` console errors).

### AF-12: ESM `NodeNext` Missing `.js` Extensions & Strict `noUnusedLocals` Errors
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Import `verifyFirebaseToken` into `server/src/routes/cloudinarySign.ts` and mount in `server/src/index.ts`."*
- **(2) Faulty AI output**:
  ```ts
  import { verifyFirebaseToken } from '../middleware/auth'; // missing .js under NodeNext!
  router.post('/sign-cloudinary', verifyFirebaseToken, (req: Request, res: Response) => { ... });
  ```
- **(3) Architectural root-cause explanation**: Under `"moduleResolution": "NodeNext"`, TypeScript requires explicit `.js` specifiers for relative ESM imports, and `noUnusedParameters: true` rejects unused `req`.
- **(4) Verified manual fix applied (`1fe115d`, `b18d136`)**: Used `.js` extensions (`'../middleware/auth.js'`, `'../config/env.js'`, `'./routes/cloudinarySign.js'`) and renamed unused `req` to `_req`. Verified `npm run typecheck` passes with `0` errors across all 3 workspaces (`evidence/hw4_00_cli_contract_verification_log.txt`).

---

## 4. Residual Risks & Production Hardening Recommendations (`AF-13`)

1. **Local Fallback Signing Secret (`cloudinarySign.ts`)**: Require real `CLOUDINARY_*` credentials at startup in production (fail fast when missing) and remove local fallback strings.
2. **Cloudinary Server-Side Timestamp Enforcement**: `ttl: 3600` is returned as contract metadata alongside Cloudinary's native 1-hour timestamp window; validate `expiresAt` on custom proxies if tighter windows (e.g., 120s) are needed.
3. **Inherited Production Hardening Gaps (from HW1)**: Disable `ALLOW_DEV_BEARER_AUTH` and `MEDIA_PROVIDER=local-signed` in production, upgrade `multer@1.4.5-lts.2` to `>= 2.3.0`, code-split Firebase chunks, add rate limiting & magic-byte checks, and replace the in-memory WS relay with Pusher Cloud or Redis pub/sub.
