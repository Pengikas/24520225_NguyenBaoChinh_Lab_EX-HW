# Project Rules — Lab 06 Homework 1 (`24520225_NguyenBaoChinh_Lab06_HW1`)

This document defines the mandatory technical, security, accessibility, and workflow standards for **`24520225_NguyenBaoChinh_Lab06_HW1`**. All changes across `shared/`, `server/`, `client/`, and `scripts/` must comply with these rules.

---

## 1. Zero Legacy Debt Policy

- **FORBIDDEN**: Installing, importing, or referencing `gridfs-stream`, `multer-gridfs-storage`, `GridFSBucket`, or any dead `*.herokuapp.com` endpoint anywhere in source, configuration, or env template files.
- **REQUIRED**: All API requests must target `/api/v2/*` via the configured `VITE_API_BASE_URL`.
- **ENFORCEMENT**: Run `npm run audit:legacy` (`scripts/audit-legacy-debt.mjs`) before every release/commit; it must exit `0` with zero violations.

---

## 2. Modern React 19, TypeScript Strict & Shared Zod Contracts

- **React 19 Entry**: Mount exclusively via `createRoot` wrapped in `<StrictMode>` (`client/src/main.tsx`). Legacy `ReactDOM.render` is forbidden.
- **Strict TypeScript Across All Workspaces**: `shared/tsconfig.json`, `server/tsconfig.json`, and `client/tsconfig.json` must maintain:
  - `"strict": true`
  - `"noUncheckedIndexedAccess": true`
  - `"noUnusedLocals": true`
  - `"noUnusedParameters": true`
  - `"noFallthroughCasesInSwitch": true`
- **Single Source of Truth**: Keep all DTO types, media limits, MIME allowlists, Pusher event names, and Zod schemas inside `shared/src/contracts.ts` (`@justice/shared`).
- **Proper Type Narrowing**: Never bypass discriminated unions such as Zod `SafeParseReturnType` with non-null assertions (`parsed.data!`). Always narrow explicitly (`if (errors.length > 0 || !file || !parsed.success) return;`).
- **Client Build Script**: Keep `client/package.json` `"build"` as `"tsc --noEmit && vite build"` so `"noEmit": true` does not conflict with `tsc -b`.

---

## 3. WCAG 2.2 AA & Accessible Social UI Standards

- **Heading Hierarchy**: Maintain logical order (`<h1>` brand header in `App.tsx` -> `<h2>` section headings -> `<h3>` post authors & modal titles).
- **Semantic Elements & Controls**:
  - Use `<article>`, `<header>`, `<nav>`, `<main>`, `<section>`, `<time dateTime={...}>`, and semantic `<button type="button">` for interactive controls.
  - **FORBIDDEN**: Using `<div onClick>` or non-semantic click targets.
- **ARIA State & Live Regions**:
  - Toggle buttons must expose `aria-pressed` (Support, Save) and expandable sections must expose `aria-expanded` + `aria-controls` (Comments).
  - Modals (`StoriesCarousel`, `AuthModal`, `AddStoryModal`) must use `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and support `Escape` (plus `ArrowLeft`/`ArrowRight` in `StoriesCarousel`).
  - Dynamic errors/status/progress must use `role="alert"`, `role="status"` / `aria-live="polite"`, and `role="progressbar"` (`aria-valuemin`, `aria-valuemax`, `aria-valuenow`).
  - Decorative `lucide-react` icons must carry `aria-hidden="true"`.
- **Media Accessibility & Contrast**:
  - Every `<img>` must have descriptive non-empty `alt` text (enforced by Zod `mediaAlt` min 3 chars).
  - Maintain >= 4.5:1 text contrast (`--accent-strong: #0369a1`, hover `#075985`, `#f8fafc` on `#0b1120` / `#111c33`), preserve `.skip-link`, and keep visible `:focus-visible` outlines.
- **Stable Keys & Clean Console**: Key feed posts by unique MongoDB `post._id` (and comments by `comment._id`) — never array indexes. Keep initial page load at **0 console errors and 0 console warnings**.

---

## 4. Secure Direct Media Upload (`POST /api/v2/media/sign`)

- **Short-Lived Signed Parameters Only**: Issue upload signatures with a `120s` TTL (`TTL_SECONDS = 120`) in `server/src/services/mediaSigner.ts`. Support R2/S3 presigned `PUT`, Cloudinary signed `POST`, and `local-signed` HMAC-SHA256 fallback without storing binaries in MongoDB.
- **Strict File Validation**: Validate `filename`, `contentType` (`ALLOWED_MEDIA_MIME_TYPES`), `sizeBytes` (<= `15 MB`), and `folder` (`posts` | `stories`) on both client and server via `MediaSignRequestSchema`.
- **Native `FormData` + Progress Bar**: Perform browser uploads via `XMLHttpRequest` + native `FormData` (or signed `PUT`) in `client/src/lib/api.ts`, reporting live percentage updates through `xhr.upload.onprogress`.
- **Safe Disk Path Resolution**: In `server/src/routes/media.ts` and `server/src/index.ts`, anchor `UPLOADS_ROOT` using `path.resolve(import.meta.dirname, ...)` and strip traversal segments (`path.normalize(objectKey).replace(/^(\.\.(\/|\\|$))+/, '')`) before writing. Verify local HMAC signatures with `crypto.timingSafeEqual`.

---

## 5. Authorization Middleware & HTTP 401 Enforcement

- **Protect All Mutation Endpoints**: `POST /api/v2/media/sign`, `POST /api/v2/posts`, `POST /api/v2/posts/:id/like`, `POST /api/v2/posts/:id/comments`, `DELETE /api/v2/posts/:id`, `POST /api/v2/stories`, and `GET /api/v2/auth/me` must pass through `requireFirebaseAuth`.
- **Strict HTTP `401` Rejection**: Any missing, malformed, empty, invalid, or expired `Authorization: Bearer <token>` header must immediately return HTTP `401` JSON.
- **Resource Ownership (`403`)**: `DELETE /api/v2/posts/:id` must verify `post.authorUid === req.user!.uid` and return HTTP `403` otherwise.
- **Production Auth Safety**: `ALLOW_DEV_BEARER_AUTH` and `POST /api/v2/auth/dev-token` are strictly disabled when `NODE_ENV === 'production'`.

---

## 6. Express 5 + Mongoose 8 Data & Indexing Rules

- **Schema Timestamps & Feed Index**: Both `Post` and `Story` schemas must declare `{ timestamps: true }` and explicit `.index({ createdAt: -1 })`.
- **Index Synchronization**: Call `Post.syncIndexes()` and `Story.syncIndexes()` during `connectDatabase()` (`server/src/config/db.ts`).
- **Validation & Serialization**: Validate all JSON request bodies with `validateBody(schema)` (returning HTTP `400` with `issues`). Serialize Mongoose documents through explicit DTO helpers (`serializePost`, `serializeStory`) with ISO timestamps and stringified `_id`s.
- **Centralized Error Handling**: Route unexpected errors through `errorHandler` and expected domain errors via `HttpError`.

---

## 7. Pusher Real-Time Delta-Sync & Cleanup Discipline

- **Delta Events Only**: Broadcast compact delta payloads (`post:created`, `post:liked`, `post:commented`, `post:deleted`, `story:created`) rather than refetching the entire feed list.
- **Dual Duplicate Prevention & Optimistic Reconciliation**: Deduplicate incoming `post:created` events by **both** `p._id === incoming._id` and `p.clientMutationId === incoming.clientMutationId`, replacing optimistic placeholders with the persisted MongoDB document. Roll back optimistic posts if signing, upload, or persistence fails.
- **Automatic Cleanup (StrictMode-Safe)**:
  - Defer `new Pusher(...)` initialization by one tick (`window.setTimeout(..., 0)`) inside `usePusherFeedSync.ts` so React 19 `StrictMode` double-mount does not abort an in-flight handshake.
  - Always clean up in the effect return: cancel timer, `channel.unbind_all()`, `pusher.unsubscribe(channelName)`, `pusher.connection.unbind('state_change', onStateChange)`, and `pusher.disconnect()`.
- **Local Relay Compatibility**: Parse `msg.data` safely whether serialized as a JSON string or plain object in `server/src/services/realtime.ts` for Pusher protocol 7 compliance.

---

## 8. Git & Secrets Hygiene

- **Never Commit Secrets or Generated Files**: `.env`, `server/.env`, `client/.env`, `.mongodb-data/`, `server/uploads/*` (except `.gitkeep`), `node_modules/`, and `dist/` must remain in `.gitignore`. Keep `.env.example` free of real credentials and broken non-empty placeholder keys for disabled providers.
- **Pre-Commit Verification Gate**:
  - `npm run typecheck` exits `0`.
  - `npm run build` exits `0`.
  - `npm run audit:legacy` prints `PASSED` (0 violations).
- **Focused Commits**: Separate shared contracts, server core, server auth/routes/services, client core/WCAG, client upload/realtime, evidence, and documentation into clear local Git commits.
