# AI Failure Audit — Lab 06 Homework 4 (`24520225_NguyenBaoChinh_Lab06_HW4`)

This document audits AI code-generation failure modes across the inherited **Homework 1** platform and the **Homework 4 Code Contract** additions (`verifyFirebaseToken`, `POST /sign-cloudinary` with 3600s TTL, and WCAG 2.2 AA `EvidencePostCard`), recording mitigated/fixed issues alongside residual production hardening risks.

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
| **AF-09** | Unauthenticated `/sign-cloudinary` Route & `verifyFirebaseToken` Symbol Drift *(HW4)* | Critical | **Mitigated & Typechecked** | `server/src/middleware/auth.ts`, `server/src/routes/cloudinarySign.ts`, `server/src/index.ts` |
| **AF-10** | Replayable Upload Signatures, Unscoped Folder, or Secret Leakage *(HW4)* | High | **Mitigated & Typechecked** | `server/src/routes/cloudinarySign.ts`, `client/src/lib/api.ts` |
| **AF-11** | Non-Semantic `EvidencePostCard`, Missing `loading="lazy"` / `aria-pressed`, or Console Noise *(HW4)* | Medium | **Mitigated & Typechecked** | `client/src/types/post.ts`, `client/src/components/EvidencePostCard.tsx`, `client/src/index.css` |
| **AF-12** | ESM `NodeNext` Missing `.js` Extensions & Strict `noUnusedLocals` Errors *(HW4)* | Medium | **Mitigated & Typechecked** | `server/src/routes/cloudinarySign.ts`, `server/src/index.ts`, `client/src/App.tsx` |
| **AF-13** | Residual Risks (Local Fallback Secrets, Cloudinary TTL Enforcement, Dev Auth, `multer@1.x`, Bundle Size, Rate Limits, Magic Bytes, Single-Node Relay, Pending HW4 Browser Screenshots) | Medium | **Residual Risk / Open** | `server/src/routes/cloudinarySign.ts`, `server/src/middleware/auth.ts`, `server/package.json`, `client/vite.config.ts`, `evidence/` |

---

## 2. Detailed Analysis — Inherited Mitigations & Fixes (`AF-01`–`AF-08`)

### AF-01: Legacy GridFS & Dead `*.herokuapp.com` Endpoint Hallucination
- **Fix**: Zero GridFS libraries in `server/package.json`; all frontend API calls use `VITE_API_BASE_URL` via `client/src/lib/api.ts`; `scripts/audit-legacy-debt.mjs` (`npm run audit:legacy`) exits `0` with `0 GridFS references, 0 *.herokuapp.com endpoints`.

### AF-02: Missing `AuthFormSchema` Export & Unnarrowed Zod `SafeParseReturnType`
- **Fix**: Exported `AuthFormSchema` / `AuthFormInput` in `shared/src/contracts.ts` (`7d835f0`) and replaced non-null assertion `parsed.data!` in `client/src/components/PostComposer.tsx` with explicit `if (errors.length > 0 || !file || !parsed.success)` narrowing.

### AF-03: Missing `vite/client` Type Reference & `tsc -b` + `noEmit: true` Conflict
- **Fix**: Added `client/src/vite-env.d.ts` (`/// <reference types="vite/client" />`) and changed `client/package.json` `"build"` script to `"tsc --noEmit && vite build"`.

### AF-04: Placeholder Cloud Credentials Hijacking Local Signer & Pusher Relay
- **Fix**: Kept `.env.example` free of broken non-empty placeholder values, defaulting to `MEDIA_PROVIDER=local-signed`, `ALLOW_DEV_BEARER_AUTH=true`, and local WS host `127.0.0.1:5050`.

### AF-05: React 19 `StrictMode` WebSocket Abort Warning & Pusher Protocol 7 `msg.data` Parsing
- **Fix**: Deferred `new Pusher(...)` initialization by one tick (`window.setTimeout(..., 0)`) in `client/src/hooks/usePusherFeedSync.ts` with full cleanup; normalized string/object `msg.data` in `server/src/services/realtime.ts`.

### AF-06: WCAG 2.2 AA Primary Button Contrast & Missing `<h1>` Hierarchy
- **Fix**: Darkened `--accent-strong` to `#0369a1` (~5.9:1 with `#ffffff`) in `client/src/index.css` and upgraded the navbar brand to `<h1>` in `client/src/App.tsx`.

### AF-07: CWD-Dependent Upload Path & Unauthenticated Mutation Bypass
- **Fix**: Anchored `UPLOADS_ROOT` via `import.meta.dirname` in `server/src/routes/media.ts` and `server/src/index.ts`; guarded all mutation routes behind `requireFirebaseAuth` returning HTTP `401`.

### AF-08: Optimistic Update + Pusher Broadcast Duplicate Post Race Condition
- **Fix**: Generated per-submission `clientMutationId` (`mut_${crypto.randomUUID()}`) and deduplicated on both `_id` and `clientMutationId` in `client/src/App.tsx`.

---

## 3. Detailed Analysis — Homework 4 Code Contract Failure Modes (`AF-09`–`AF-12`)

### AF-09: Unauthenticated `/sign-cloudinary` Route & `verifyFirebaseToken` Symbol Drift
- **Common AI Failure**: Creating a standalone `/sign-cloudinary` endpoint without auth middleware (allowing anonymous signature minting) or inventing an incompatible middleware name that drifts from the Code Contract (`verifyFirebaseToken`).
- **Implemented Fix**:
  - Exported `export const verifyFirebaseToken = requireFirebaseAuth;` in `server/src/middleware/auth.ts` (`1fe115d`), reusing the exact production-hardened Firebase Admin / dev-guard logic.
  - Attached `verifyFirebaseToken` directly to `router.post('/sign-cloudinary', verifyFirebaseToken, ...)` in `server/src/routes/cloudinarySign.ts`.
  - Mounted `cloudinarySignRouter` at both `/` (`POST /sign-cloudinary`) and `/api/v2/media` (`POST /api/v2/media/sign-cloudinary`) in `server/src/index.ts`.

### AF-10: Replayable Upload Signatures, Unscoped Folder, or Secret Leakage
- **Common AI Failure**: Accepting arbitrary client `folder` / `public_id` values, omitting expiration metadata, or accidentally exposing `CLOUDINARY_API_SECRET` in the JSON payload sent to the browser.
- **Implemented Fix**:
  - Hardcoded `const folder = 'evidence-feed';` and `const STRICT_EPHEMERAL_TTL_SECONDS = 3600;` server-side in `server/src/routes/cloudinarySign.ts`.
  - Signed only `{ timestamp, folder }` using `cloudinary.utils.api_sign_request()` and returned strictly public signing fields plus `ttl: 3600` and ISO-8601 `expiresAt` (never the secret).
  - Typed the client response explicitly via `CloudinarySignContractResponse` in `client/src/lib/api.ts` (`b18d136`).

### AF-11: Non-Semantic `EvidencePostCard`, Missing `loading="lazy"` / `aria-pressed`, or Console Noise
- **Common AI Failure**: Rendering post cards with nested `<div>` elements, clickable `<div onClick>` controls, eager image loading without `alt` text, missing `aria-pressed` state, or leftover `console.log`/`console.warn` debug statements.
- **Implemented Fix**:
  - Created `client/src/types/post.ts` and `client/src/components/EvidencePostCard.tsx` (`e827625`) with exact semantic markup: `<article className="evidence-card" aria-labelledby={...}>`, `<header className="flex justify-between">`, matching `<h3>`, `<time dateTime={post.createdAt}>`, `<img loading="lazy" className="media-preview" alt={post.mediaAlt || post.caption} />`, and `<button type="button" aria-pressed={verified}>` toggling `"Verify Evidence"` / `"Evidence Verified"`.
  - Added clean layout styles (`.flex`, `.justify-between`, `.evidence-card`, `.media-preview`) in `client/src/index.css` without introducing any console logs or warnings.

### AF-12: ESM `NodeNext` Missing `.js` Extensions & Strict `noUnusedLocals` Errors
- **Common AI Failure**: Omitting `.js` extensions on relative imports in `@justice/server` (failing `tsc --noEmit` under `moduleResolution: "NodeNext"`) or leaving unused `req` / type parameters under `noUnusedParameters: true` / `noUnusedLocals: true`.
- **Implemented Fix**:
  - Used explicit `.js` import specifiers (`'../middleware/auth.js'`, `'../config/env.js'`, `'./routes/cloudinarySign.js'`) and prefixed unused handler parameter `_req: Request`.
  - Verified with `npm run typecheck` across `@justice/shared`, `@justice/server`, and `@justice/client` (`0` errors).

---

## 4. Residual Risks & Pending Actions (`AF-13`)

1. **Local Fallback Signing Secret in `cloudinarySign.ts`**:
   - *Current State*: When `CLOUDINARY_API_SECRET` is unset locally, `server/src/routes/cloudinarySign.ts` falls back to `env.LOCAL_SIGNING_SECRET` with placeholder `apiKey` (`'local-dev-cloudinary-key'`) and `cloudName` (`'local-evidence-cloud'`).
   - *Recommendation*: In production, require real `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` at startup (fail fast when missing) and remove fallback string literals.
2. **Cloudinary Server-Side Timestamp Enforcement**:
   - *Current State*: `POST /sign-cloudinary` returns `ttl: 3600` and `expiresAt` in JSON, but Cloudinary's native signed upload window defaults to 1 hour (3600s) based on `timestamp` alone; `ttl` is an informational contract field rather than a cryptographic parameter signed into `api_sign_request`.
   - *Recommendation*: Document this behavior clearly and validate `expiresAt` on any custom upload proxy/webhook if stricter TTL windows (e.g., 120s like `mediaSigner.ts`) are required.
3. **Pending HW4 Live Browser Evidence Screenshots (`evidence/hw4_01`–`hw4_03`)**:
   - *Current State*: Code commits (`1fe115d`, `e827625`, `b18d136`) passed `npm run typecheck` and `npm run audit:legacy`, and the local stack (MongoDB `27017`, Express 5 `5050`, Vite `5173`) started cleanly. Automated Chrome screenshot capture could not run because Chrome remote debugging was not enabled (`DevToolsActivePort` missing).
   - *Recommendation*: Enable `chrome://inspect/#remote-debugging` and capture the 3 strictly unique 1-to-1 screenshots (`hw4_01_zero_trust_401_token_validation.png`, `hw4_02_ephemeral_ttl_3600_signature.png`, `hw4_03_wcag_evidence_post_card_a11y.png`) in a separate commit.
4. **Inherited Production Hardening Gaps (from HW1)**:
   - Disable `ALLOW_DEV_BEARER_AUTH` and `MEDIA_PROVIDER=local-signed` in production (`NODE_ENV=production` + real Firebase Admin credentials + R2/S3/Cloudinary).
   - Upgrade `multer@1.4.5-lts.2` (deprecated) to `2.x` or remove it in cloud-only deployments.
   - Code-split Firebase SDK chunks in `client/vite.config.ts` to eliminate the Vite 500 kB chunk warning.
   - Add per-IP / per-UID rate limiting on auth, signing, and mutation endpoints, plus magic-byte inspection for server-side uploads.
   - Replace in-memory `localSubscribers` WS relay with Pusher Cloud or Redis pub/sub for multi-instance deployments.
