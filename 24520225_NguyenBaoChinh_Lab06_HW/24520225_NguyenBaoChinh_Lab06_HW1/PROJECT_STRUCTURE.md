# Project Structure — Lab 06 Homework 1 (`24520225_NguyenBaoChinh_Lab06_HW1`)

## 1. Project Overview

Standalone npm-workspaces monorepo for **Lab 06 — Homework 1: `#JusticeForHimassTanVuu` Media Social Platform**, implementing:
1. **Shared Contract Layer (`@justice/shared`)**: TypeScript strict DTOs, allowed media MIME types, size caps, Pusher event constants, and **Zod** validation schemas shared identically across client and server.
2. **Modern Backend (`@justice/server`)**: **Express 5** + **Mongoose 8** (`Post` and `Story` schemas with `timestamps: true` and `{ createdAt: -1 }` index), **Firebase Admin** Bearer token authorization middleware (rejecting unauthenticated mutations with **HTTP `401`**), short-lived **Signed Direct Media Upload** (`POST /api/v2/media/sign` supporting Cloudflare R2 / AWS S3 presigned `PUT`, Cloudinary signed `POST`, and HMAC-SHA256 `local-signed` fallback), and **Pusher Channels** real-time delta-sync (with an embedded Pusher-protocol WebSocket relay for local development).
3. **Modern Frontend (`@justice/client`)**: **React 19** (`createRoot` + `StrictMode`) + **Vite 6** + **TypeScript Strict**, **Incident Stories Carousel** with keyboard-accessible lightbox modal, **WCAG 2.2 AA** social evidence cards (`<article>`, `<button>`, `aria-pressed`, `aria-expanded`, non-empty `alt`, contrast >= 4.5:1), **native browser `FormData` upload** with real-time `XMLHttpRequest` progress bar and dynamic optimistic reconciliation, and **Pusher delta-sync** hook with automatic cleanup and dual duplicate prevention.
4. **Zero Legacy Debt Enforcement**: Automated audit script (`scripts/audit-legacy-debt.mjs`) ensuring zero GridFS libraries and zero dead `*.herokuapp.com` endpoints.

---

## 2. Tech Stack & Installed Versions

**Environment**: Node.js `v24.18.0`, npm `11.16.0`, git `2.56.0`.

### Shared & Tooling (`package.json`, `shared/package.json`)
| Component | Declared / Installed Version | Notes |
| :--- | :--- | :--- |
| Schema Validation | `zod` (`^3.24.2` / `3.25.76`) | Shared contracts across `@justice/shared`, `@justice/server`, `@justice/client` |
| TypeScript Compiler | `typescript` (`^5.8.2` / `5.9.3`) | `strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true` |
| TypeScript Runner | `tsx` (`^4.19.3` / `4.23.16`) | Dev watch runner (`tsx watch src/index.ts`) in `@justice/server` |

### Server Dependencies (`server/package.json`)
| Component | Declared / Installed Version | Notes |
| :--- | :--- | :--- |
| Web Framework | `express` (`^5.1.0` / `5.3.0`) | Express 5 REST API (`/api/v2/*`) |
| MongoDB ODM | `mongoose` (`^8.13.2` / `8.24.15`) | `timestamps: true`, explicit `{ createdAt: -1 }` indexes |
| Firebase Admin Auth | `firebase-admin` (`^13.2.0` / `13.10.0`) | Verifies Firebase ID tokens in `requireFirebaseAuth` |
| S3 / R2 Signing | `@aws-sdk/client-s3` (`^3.782.0` / `3.1197.0`) | `S3Client`, `PutObjectCommand` for R2 / S3 mode |
| S3 Presigner | `@aws-sdk/s3-request-presigner` (`^3.782.0` / `3.1197.0`) | `getSignedUrl` with 120s TTL |
| Cloudinary SDK | `cloudinary` (`^2.6.0` / `2.12.0`) | `api_sign_request` for signed `FormData` upload |
| Pusher Server SDK | `pusher` (`^5.2.0` / `5.3.4`) | Triggers delta-sync events on Pusher Cloud when configured |
| WebSocket Relay | `ws` (`^8.18.1` / `8.23.4`) | Local Pusher-protocol 7 WebSocket relay on HTTP server |
| Multipart Parser | `multer` (`^1.4.5-lts.2` / `1.4.5-lts.2`) | Memory storage handler for `local-signed` direct upload endpoint only (zero GridFS) |
| Security Headers | `helmet` (`^8.1.0` / `8.3.1`) | `crossOriginResourcePolicy: { policy: 'cross-origin' }` |
| CORS Middleware | `cors` (`^2.8.5` / `2.8.6`) | Restricted to `CLIENT_ORIGIN` with credentials |
| Env Loader | `dotenv` (`^16.4.7` / `16.6.1`) | Loaded via `import 'dotenv/config'` |

### Client Dependencies (`client/package.json`)
| Component | Declared / Installed Version | Notes |
| :--- | :--- | :--- |
| UI Library | `react` (`^19.1.0` / `19.3.1`) | React 19 `StrictMode` |
| DOM Renderer | `react-dom` (`^19.1.0` / `19.3.1`) | `createRoot` entry in `client/src/main.tsx` |
| Bundler / Dev Server | `vite` (`^6.2.5` / `6.4.6`) | `@vitejs/plugin-react` (`^4.3.4`), dev server on port `5173` |
| Firebase Web SDK | `firebase` (`^11.5.0` / `11.10.0`) | Modular Auth (`getAuth`, Google & Email/Password providers) |
| Pusher Client SDK | `pusher-js` (`^8.4.0` / `8.6.0`) | Delta-sync WebSocket subscriber with cleanup |
| Icons | `lucide-react` (`^0.487.0` / `0.487.0`) | Decorative icons paired with `aria-hidden="true"` |

---

## 3. Actual Directory Tree

```text
24520225_NguyenBaoChinh_Lab06_HW1/
├── .env.example                                   # Safe local defaults & template for Cloudinary/R2/S3/Firebase/Pusher
├── .gitignore                                     # Ignores node_modules/, dist/, .env*, server/uploads/*, .mongodb-data/
├── package.json                                   # Root npm workspaces config & build/typecheck/audit scripts
├── package-lock.json                              # Locked dependency tree
├── PROJECT_STRUCTURE.md                           # Architecture, stack, directory tree, and symbol map
├── project-rules.md                               # Mandatory engineering, security, and WCAG 2.2 AA standards
├── AI_FAILURE_AUDIT.md                            # Audit of mitigated AI failure modes & residual risks
├── TASK_DECOMPOSITION.md                          # Phase-by-phase WBS & requirements traceability matrix
├── scripts/
│   └── audit-legacy-debt.mjs                      # Scans repo for GridFS & *.herokuapp.com violations
├── shared/
│   ├── package.json                               # @justice/shared workspace manifest
│   ├── tsconfig.json                              # Strict TS config emitting dist/ + declarations
│   └── src/
│       └── contracts.ts                           # Shared Zod schemas, DTO types, and PUSHER_EVENTS
├── server/
│   ├── package.json                               # @justice/server workspace manifest (Express 5 + Mongoose 8)
│   ├── tsconfig.json                              # Strict TS config (ES2022, NodeNext)
│   ├── .env                                       # Local runtime env (gitignored)
│   ├── uploads/
│   │   └── .gitkeep                               # Flat disk upload target for local-signed mode (files gitignored)
│   └── src/
│       ├── index.ts                               # Express 5 bootstrap, security middleware, /api/v2/health, WS relay
│       ├── seed.ts                                # Idempotent initial #JusticeForHimassTanVuu stories & posts seed
│       ├── config/
│       │   ├── env.ts                             # Zod-validated environment configuration
│       │   └── db.ts                              # MongoDB connection + syncIndexes() for Post and Story
│       ├── models/
│       │   ├── Post.ts                            # Mongoose 8 Post schema (timestamps: true, index { createdAt: -1 })
│       │   └── Story.ts                           # Mongoose 8 Story schema (timestamps: true, index { createdAt: -1 })
│       ├── middleware/
│       │   ├── auth.ts                            # requireFirebaseAuth (HTTP 401), signDevBearerToken()
│       │   ├── validate.ts                        # Generic Zod validateBody() middleware
│       │   └── errorHandler.ts                    # HttpError class & centralized Express 5 errorHandler
│       ├── services/
│       │   ├── mediaSigner.ts                     # R2/S3 PUT, Cloudinary POST, local-signed HMAC-SHA256 (120s TTL)
│       │   └── realtime.ts                        # Pusher Cloud trigger + local Pusher-protocol WS relay
│       └── routes/
│           ├── auth.ts                            # GET /api/v2/auth/me, POST /api/v2/auth/dev-token
│           ├── media.ts                           # POST /api/v2/media/sign, POST /api/v2/media/direct-upload
│           ├── posts.ts                           # CRUD + like + comment endpoints with Pusher delta broadcasts
│           └── stories.ts                         # GET/POST stories endpoints with Pusher delta broadcasts
├── client/
│   ├── package.json                               # @justice/client workspace manifest (React 19 + Vite 6)
│   ├── tsconfig.json                              # Strict TS config (DOM, ESNext, bundler, noEmit)
│   ├── vite.config.ts                             # Vite React plugin config (port 5173)
│   ├── index.html                                 # App shell HTML mounting #root
│   ├── .env                                       # Local Vite runtime env (gitignored)
│   └── src/
│       ├── vite-env.d.ts                          # Vite client type reference for import.meta.env
│       ├── main.tsx                               # React 19 createRoot + StrictMode + AuthProvider
│       ├── index.css                              # Dark-theme WCAG 2.2 AA stylesheet (>= 4.5:1 contrast, focus-visible)
│       ├── App.tsx                                # Feed state, optimistic post reconciliation, Pusher handlers, 401 probe
│       ├── lib/
│       │   ├── firebase.ts                        # Modular Firebase Web Auth helpers (Google & Email/Password)
│       │   └── api.ts                             # Typed /api/v2/* client + XMLHttpRequest FormData progress upload
│       ├── hooks/
│       │   ├── useAuth.tsx                        # AuthProvider / useAuth supporting Firebase & dev Bearer token
│       │   └── usePusherFeedSync.ts               # Delta-sync Pusher hook with StrictMode-safe init & cleanup
│       └── components/
│           ├── StoriesCarousel.tsx                # Horizontal carousel + keyboard-accessible lightbox modal
│           ├── PostCard.tsx                       # Semantic WCAG 2.2 AA evidence card (Support, Comments, Save, Delete)
│           ├── PostComposer.tsx                   # Zod-validated upload form, live preview & progress bar
│           ├── AuthModal.tsx                      # Sign-in dialog (Firebase or Local Bearer Auth fallback)
│           └── AddStoryModal.tsx                  # Zod-validated story upload modal
└── evidence/
    ├── 00_cli_api_verification_log.txt            # CLI output: typecheck, audit:legacy, health, 401, sign, git log
    ├── 01_overview_and_pusher_connected.png       # Overview UI & live Pusher connection
    ├── 02_auth_middleware_http_401.png            # UI proof of HTTP 401 rejection without Bearer token
    ├── 03_zod_validation_errors.png               # Client-side Zod validation errors (role="alert")
    ├── 04_stories_carousel_modal.png              # Stories Carousel lightbox modal
    ├── 05_signed_formdata_upload_published.png    # Signed FormData upload published & reconciled
    ├── 06_wcag_aria_pressed_and_comments.png      # WCAG aria-pressed, aria-expanded, and comments interaction
    ├── 07_pusher_realtime_delta_sync.png          # Cross-tab real-time delta-sync without duplicates
    ├── 08_express5_mongoose8_health_indexes.png   # /api/v2/health JSON proving Express 5 & { createdAt: -1 }
    └── EVIDENCE_REPORT.md                         # Rubric-aligned verification summary report
```

Ignored runtime/build directories not shown above: `node_modules/`, `shared/dist/`, `server/dist/`, `client/dist/`, `.mongodb-data/`, and uploaded binaries inside `server/uploads/posts/`.

---

## 4. Detailed File & Symbol Breakdown

### Root & Scripts
- `package.json`: Defines npm workspaces (`shared`, `server`, `client`) and scripts `dev:server`, `dev:client`, `build:shared`, `build:server`, `build:client`, `build`, `typecheck`, `audit:legacy`.
- `.env.example`: Safe local defaults (`MEDIA_PROVIDER=local-signed`, `ALLOW_DEV_BEARER_AUTH=true`, `VITE_PUSHER_WS_HOST=127.0.0.1`, `VITE_PUSHER_WS_PORT=5050`) plus empty slots for Cloudinary, R2/S3, Firebase, and Pusher Cloud.
- `.gitignore`: Excludes `node_modules/`, `dist/`, `build/`, `.env`, `server/.env`, `client/.env`, `server/uploads/*` (except `.gitkeep`), `.mongodb-data/`, logs, `.DS_Store`, and `coverage/`.
- `scripts/audit-legacy-debt.mjs`: Recursively inspects source/config files against 4 forbidden regex rules (`gridfs-stream`, `multer-gridfs-storage`, `GridFSBucket`, `*.herokuapp.com`) and exits `1` on any match.

### Shared Contracts (`shared/src/contracts.ts`)
- Constants: `ALLOWED_MEDIA_MIME_TYPES`, `MAX_MEDIA_SIZE_BYTES` (`15 * 1024 * 1024`), `EVIDENCE_CATEGORIES`, `PUSHER_EVENTS` (`post:created`, `post:liked`, `post:commented`, `post:deleted`, `story:created`).
- Zod Schemas & Types: `MediaSignRequestSchema`, `MediaSignResponseSchema`, `CommentSchema`, `CreateCommentSchema`, `CreatePostSchema`, `PostDTOSchema`, `CreateStorySchema`, `StoryDTOSchema`, `AuthFormSchema`, `DevSignInSchema`.
- Delta Payload Interfaces: `PostLikedDelta`, `PostCommentedDelta`, `PostDeletedDelta`.

### Backend (`server/src/`)
- `config/env.ts`: Parses and validates `process.env` with Zod (`EnvSchema`), exporting typed `env`.
- `config/db.ts`: `connectDatabase()` connects Mongoose with `strictQuery: true` and executes `Promise.all([Post.syncIndexes(), Story.syncIndexes()])`.
- `models/Post.ts`: `commentSubSchema` + `postSchema` (`timestamps: true`, `postSchema.index({ createdAt: -1 })`), exports `Post`, `PostDoc`, `HydratedPostDoc`.
- `models/Story.ts`: `storySchema` (`timestamps: true`, `storySchema.index({ createdAt: -1 })`), exports `Story`, `StoryDoc`.
- `middleware/auth.ts`: Exports `AuthenticatedUser`, `signDevBearerToken()`, and `requireFirebaseAuth()` (verifies Firebase Admin ID tokens or dev HMAC Bearer tokens outside production; rejects missing/invalid headers with HTTP `401`).
- `middleware/validate.ts`: `validateBody(schema)` validates `req.body` via `schema.safeParse()`, returning HTTP `400` with structured `issues` on failure.
- `middleware/errorHandler.ts`: Exports `HttpError` and centralized Express 5 `errorHandler`.
- `services/mediaSigner.ts`:
  - `sanitizeObjectKey(folder, filename)`: Strips unsafe chars, adds timestamp + random hex nonce.
  - `createSignedMediaUpload(input, uid)`: Supports `r2`/`s3` (`PutObjectCommand` + `getSignedUrl`), `cloudinary` (`cloudinary.utils.api_sign_request`), and `local-signed` (HMAC-SHA256) with `TTL_SECONDS = 120`.
  - `verifyLocalSignedUpload(fields)`: Checks expiry and constant-time HMAC signature (`crypto.timingSafeEqual`).
- `services/realtime.ts`:
  - `attachLocalPusherRelay(httpServer)`: Attaches a `ws` WebSocket server implementing Pusher protocol 7 handshake, ping/pong, subscribe/unsubscribe, and safe `msg.data` parsing (string or object) when Pusher Cloud credentials are unset.
  - `publishDeltaEvent(eventName, payload)`: Uses `pusherClient.trigger()` in Cloud mode or broadcasts JSON frames to subscribed WS clients locally.
- `routes/auth.ts`: `authRouter` (`GET /me`, `POST /dev-token`).
- `routes/media.ts`: `mediaRouter` (`POST /sign` behind `requireFirebaseAuth` + `validateBody(MediaSignRequestSchema)`; `POST /direct-upload` saving signed uploads to `UPLOADS_ROOT = path.resolve(import.meta.dirname, '../../uploads')` via `multer.memoryStorage()`).
- `routes/posts.ts`: `postsRouter` with `serializePost()` (`GET /`, `POST /`, `POST /:id/like`, `POST /:id/comments`, `DELETE /:id` with author ownership check returning `403`).
- `routes/stories.ts`: `storiesRouter` with `serializeStory()` (`GET /`, `POST /`).
- `seed.ts`: `seedInitialEvidenceIfEmpty()` seeds 3 stories and 2 verified posts when collections are empty.
- `index.ts`: Express 5 entrypoint configuring `helmet`, `cors`, `express.json({ limit: '1mb' })`, static `/uploads`, `GET /api/v2/health` (returning `postIndexes`), `/api/v2/*` routers, `errorHandler`, and `attachLocalPusherRelay`.

### Frontend (`client/src/`)
- `vite-env.d.ts`: Declares `/// <reference types="vite/client" />` for typed `import.meta.env`.
- `main.tsx`: Mounts `<StrictMode><AuthProvider><App /></AuthProvider></StrictMode>` using React 19 `createRoot`.
- `index.css`: WCAG 2.2 AA dark-mode design system (`.skip-link`, `:focus-visible`, `--accent-strong: #0369a1` with hover `#075985`, responsive `.stories-track`, `.progress-track`, `.modal-backdrop`).
- `lib/firebase.ts`: Exports `isFirebaseConfigured`, `firebaseAuth`, `loginWithGoogle`, `loginWithEmail`, `registerWithEmail`, `logoutFirebase`.
- `lib/api.ts`: Exports `ApiHttpError`, `fetchPosts`, `fetchStories`, `requestDevBearerToken`, `signMediaUpload`, `uploadMediaWithProgress` (native `FormData` / `PUT` via `XMLHttpRequest` with `xhr.upload.onprogress`), `createPost`, `toggleLikePost`, `createComment`, `deletePost`, `createStory`.
- `hooks/useAuth.tsx`: `AuthProvider` & `useAuth` managing Firebase `onAuthStateChanged` and `sessionStorage`-backed dev Bearer sessions.
- `hooks/usePusherFeedSync.ts`: Connects `pusher-js` with 1-tick deferred initialization (`StrictMode`-safe) and full cleanup (`unbind_all`, `unsubscribe`, `connection.unbind`, `disconnect`).
- `components/StoriesCarousel.tsx`: Horizontal carousel with scroll controls and accessible lightbox modal (`role="dialog"`, `aria-modal="true"`, `ArrowLeft`/`ArrowRight`/`Escape` navigation).
- `components/PostCard.tsx`: Semantic `<article>` keyed by `post._id` with `OptimisticPost` progress bar, `aria-pressed` Support/Save buttons, `aria-expanded` Comments toggle, Zod-validated comment form, and owner-only Delete button.
- `components/PostComposer.tsx`: Zod-validated upload form validating MIME/size via `MediaSignRequestSchema` and fields via `CreatePostSchema`, live preview (`URL.createObjectURL` + cleanup), and accessible `role="progressbar"`.
- `components/AuthModal.tsx`: Dual-mode sign-in modal (Firebase Web SDK when configured; Local Bearer Auth fallback otherwise).
- `components/AddStoryModal.tsx`: Zod-validated modal for signing and publishing incident stories.
- `App.tsx`: Coordinates initial feed fetch, `<h1>` brand header, `Test 401 Guard` probe, Pusher delta handlers (dual deduplication on `_id` and `clientMutationId`), optimistic post insert/reconcile/rollback, optimistic like toggle, comments, deletion, and story creation.

---

## 5. API v2 Endpoint & Real-Time Event Summary

| Method & Path | Auth | Zod Schema | Pusher Delta Event |
| :--- | :--- | :--- | :--- |
| `GET /api/v2/health` | Public | — | — |
| `GET /api/v2/auth/me` | Bearer (`401`) | — | — |
| `POST /api/v2/auth/dev-token` | Public (dev only; `403` in prod) | `DevSignInSchema` | — |
| `POST /api/v2/media/sign` | Bearer (`401`) | `MediaSignRequestSchema` | — |
| `POST /api/v2/media/direct-upload` | HMAC Signature (`403` invalid/expired) | Required signed fields + `file` | — |
| `GET /api/v2/posts` | Public | — | — |
| `POST /api/v2/posts` | Bearer (`401`) | `CreatePostSchema` | `post:created` |
| `POST /api/v2/posts/:id/like` | Bearer (`401`) | Valid Mongo `ObjectId` | `post:liked` |
| `POST /api/v2/posts/:id/comments` | Bearer (`401`) | `CreateCommentSchema` | `post:commented` |
| `DELETE /api/v2/posts/:id` | Bearer (`401`) + Owner (`403`) | Valid Mongo `ObjectId` | `post:deleted` |
| `GET /api/v2/stories` | Public | — | — |
| `POST /api/v2/stories` | Bearer (`401`) | `CreateStorySchema` | `story:created` |
