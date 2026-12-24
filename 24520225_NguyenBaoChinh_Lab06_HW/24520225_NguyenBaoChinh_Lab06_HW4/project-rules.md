# Project Rules — Lab 06 Homework 4 (`24520225_NguyenBaoChinh_Lab06_HW4`)

This document defines the mandatory technical, security, accessibility, and workflow standards for **`24520225_NguyenBaoChinh_Lab06_HW4`**. All changes across `shared/`, `server/`, `client/`, and `scripts/` must comply with these rules and the **Homework 4 Code Contract**.

---

## 1. Zero Legacy Debt Policy

- **FORBIDDEN**: Installing, importing, or referencing `gridfs-stream`, `multer-gridfs-storage`, `GridFSBucket`, or any dead `*.herokuapp.com` endpoint anywhere in source, configuration, or env template files.
- **REQUIRED**: Target `/api/v2/*` (plus the exact contract endpoint `POST /sign-cloudinary` also aliased at `POST /api/v2/media/sign-cloudinary`) via the configured `VITE_API_BASE_URL`.
- **ENFORCEMENT**: Run `npm run audit:legacy` (`scripts/audit-legacy-debt.mjs`) before every commit; it must exit `0` with zero violations.

---

## 2. Modern React 19, TypeScript Strict & Contract Types

- **React 19 Entry**: Mount exclusively via `createRoot` wrapped in `<StrictMode>` (`client/src/main.tsx`). Legacy `ReactDOM.render` is forbidden.
- **Strict TypeScript Across All Workspaces**: `shared/tsconfig.json`, `server/tsconfig.json`, and `client/tsconfig.json` must maintain:
  - `"strict": true`
  - `"noUncheckedIndexedAccess": true`
  - `"noUnusedLocals": true`
  - `"noUnusedParameters": true`
  - `"noFallthroughCasesInSwitch": true`
- **ESM `NodeNext` Extensions (Server)**: All relative imports under `server/src/` must include `.js` extensions (e.g., `import { verifyFirebaseToken } from '../middleware/auth.js';`, `import cloudinarySignRouter from './routes/cloudinarySign.js';`).
- **Contract Types**:
  - Keep shared DTOs, media limits, MIME allowlists, Pusher event names, and Zod schemas inside `shared/src/contracts.ts` (`@justice/shared`).
  - Keep the Homework 4 `Post` card contract interface inside `client/src/types/post.ts` (`_id`, `username`, `mediaUrl`, `caption`, `mediaAlt?`, `createdAt`).
- **Proper Type Narrowing**: Never bypass Zod `SafeParseReturnType` with non-null assertions (`parsed.data!`). Always narrow explicitly.
- **Client Build Script**: Keep `client/package.json` `"build"` as `"tsc --noEmit && vite build"` so `"noEmit": true` does not conflict with `tsc -b`.

---

## 3. Zero-Trust Token Validation (`HTTP 401 Unauthorized`)

- **Exact Contract Middleware Export**: `server/src/middleware/auth.ts` must export `verifyFirebaseToken` (aliased to `requireFirebaseAuth`) and attach it to `POST /sign-cloudinary` (and `POST /api/v2/media/sign-cloudinary`).
- **Protect All Mutation & Signing Endpoints**: `POST /sign-cloudinary`, `POST /api/v2/media/sign-cloudinary`, `POST /api/v2/media/sign`, `POST /api/v2/posts`, `POST /api/v2/posts/:id/like`, `POST /api/v2/posts/:id/comments`, `DELETE /api/v2/posts/:id`, `POST /api/v2/stories`, and `GET /api/v2/auth/me` must require a valid Bearer token.
- **Strict HTTP `401` Rejection**: Any missing, malformed, empty, invalid, or expired `Authorization: Bearer <token>` header must immediately return HTTP `401` JSON before generating any signature or modifying database state.
- **Resource Ownership (`403`)**: `DELETE /api/v2/posts/:id` must verify `post.authorUid === req.user!.uid` and return HTTP `403` otherwise.
- **Production Auth Safety**: `ALLOW_DEV_BEARER_AUTH` and `POST /api/v2/auth/dev-token` are strictly disabled when `NODE_ENV === 'production'`.

---

## 4. Strict Ephemeral Upload Signing & TTL Discipline

- **HW4 Contract Signing Endpoint (`server/src/routes/cloudinarySign.ts`)**:
  - Route: `POST /sign-cloudinary` (mounted at both `/` and `/api/v2/media` in `server/src/index.ts`).
  - Folder Scope: Lock upload folder server-side to `'evidence-feed'` (never accept an unvalidated client-supplied folder override on this route).
  - Strict Ephemeral TTL: Set `STRICT_EPHEMERAL_TTL_SECONDS = 3600` (1 hour) and return both `ttl: 3600` and ISO-8601 `expiresAt`.
  - Signing Function: Use `cloudinary.utils.api_sign_request({ timestamp, folder }, apiSecret)`.
  - Secret Protection: Never return `CLOUDINARY_API_SECRET` or `LOCAL_SIGNING_SECRET` in any HTTP response or log.
- **Inherited Multi-Provider Signer (`POST /api/v2/media/sign`)**:
  - Keep short-lived `TTL_SECONDS = 120` in `server/src/services/mediaSigner.ts` supporting R2/S3 presigned `PUT`, Cloudinary signed `POST`, and HMAC-SHA256 `local-signed`.
  - Validate `filename`, `contentType`, `sizeBytes` (<= `15 MB`), and `folder` (`posts` | `stories`) via `MediaSignRequestSchema`.
  - Anchor `UPLOADS_ROOT` using `path.resolve(import.meta.dirname, ...)` and verify local HMAC signatures with `crypto.timingSafeEqual`.

---

## 5. WCAG 2.2 AA & `EvidencePostCard` Standards

- **Mandatory `EvidencePostCard` Contract Markup (`client/src/components/EvidencePostCard.tsx`)**:
  - Semantic container: `<article className="evidence-card" aria-labelledby={\`evidence-user-${post._id}\`}>`
  - Header layout: `<header className="flex justify-between">` with matching `<h3 id={...}>` and `<time dateTime={post.createdAt}>`
  - Accessible lazy image: `<img src={post.mediaUrl} alt={post.mediaAlt || post.caption} loading="lazy" className="media-preview" />`
  - Interactive toggle button: `<button type="button" className={...} aria-pressed={verified}>` toggling `"Verify Evidence"` / `"Evidence Verified"`
  - Clean runtime: **Zero `console.log` and zero `console.warn` calls** inside `EvidencePostCard.tsx`.
- **Global Accessibility Requirements**:
  - Heading hierarchy (`<h1>` brand header -> `<h2>` section headings -> `<h3>` card authors / modal titles).
  - Semantic `<button type="button">` for interactive controls; `<div onClick>` is forbidden.
  - `aria-pressed` on toggle controls, `aria-expanded` + `aria-controls` on expandable panels, `role="dialog"` + `aria-modal="true"` + `Escape` on modals, `role="alert"` / `role="status"` / `aria-live="polite"` on dynamic banners.
  - Contrast >= 4.5:1 (`--accent-strong: #0369a1`, hover `#075985`, `#f8fafc` on `#0b1120` / `#111c33`), `.skip-link`, and visible `:focus-visible` outlines.
  - Key feed posts by unique MongoDB `post._id` — never array indexes.

---

## 6. Express 5 + Mongoose 8 Data & Indexing Rules

- Declare `{ timestamps: true }` and explicit `.index({ createdAt: -1 })` on both `Post` and `Story` schemas.
- Call `Post.syncIndexes()` and `Story.syncIndexes()` during `connectDatabase()` (`server/src/config/db.ts`).
- Validate JSON bodies with `validateBody(schema)` and serialize Mongoose documents via explicit DTO helpers (`serializePost`, `serializeStory`).
- Route unexpected errors through centralized `errorHandler` and domain errors via `HttpError`.

---

## 7. Pusher Real-Time Delta-Sync & Cleanup Discipline

- Broadcast compact delta events (`post:created`, `post:liked`, `post:commented`, `post:deleted`, `story:created`).
- Deduplicate incoming `post:created` events by both `p._id === incoming._id` and `p.clientMutationId === incoming.clientMutationId`.
- Defer `new Pusher(...)` initialization by one tick (`window.setTimeout(..., 0)`) in `usePusherFeedSync.ts` for React 19 `StrictMode` safety and always clean up timers, bindings, subscriptions, and socket connections on unmount.
- Parse `msg.data` safely (JSON string or object) in `server/src/services/realtime.ts`.

---

## 8. Git, Evidence & Secrets Hygiene

- **Never Commit Secrets or Generated Files**: `.env`, `server/.env`, `client/.env`, `.mongodb-data/`, `server/uploads/*` (except `.gitkeep`), `node_modules/`, and `dist/` must remain in `.gitignore`.
- **1-to-1 Evidence Integrity**: Never reuse or fabricate screenshots across distinct Architectural Directives. Only commit evidence files that have actually been captured and inspected.
- **Pre-Commit Verification Gate**:
  - `npm run typecheck` exits `0`.
  - `npm run audit:legacy` prints `PASSED` (0 violations).
- **Focused Commits**: Keep backend contract routes, frontend contract types/components, client integration, and each documentation artifact in distinct, clearly scoped local Git commits.
