# Project Structure — Lab 06 Homework 4 (`24520225_NguyenBaoChinh_Lab06_HW4`)

## 1. Project Overview

Standalone npm-workspaces monorepo for **Lab 06 — Homework 4 (`#JusticeForHimassTanVuu` Media Social Platform + Homework 4 Code Contract)**, built directly on top of the Homework 1 foundation (`Express 5`, `Mongoose 8`, `Firebase Auth`, `React 19` strict, `Zod`, and `Pusher` real-time delta-sync) and implementing all **3 Homework 4 Code Contract directives**:

1. **Zero-Trust Token Validation (`HTTP 401 Unauthorized`)**: Exports `verifyFirebaseToken` (alias of `requireFirebaseAuth`) in `server/src/middleware/auth.ts` and protects `POST /sign-cloudinary` so any missing, malformed, empty, invalid, or expired `Authorization: Bearer <token>` header is immediately rejected with HTTP `401`.
2. **Strict Ephemeral TTL (`POST /sign-cloudinary`, `folder: 'evidence-feed'`, `ttl: 3600`)**: Adds `server/src/routes/cloudinarySign.ts` using `cloudinary.utils.api_sign_request({ timestamp, folder }, apiSecret)` with `STRICT_EPHEMERAL_TTL_SECONDS = 3600`, mounted at both `/` and `/api/v2/media` in `server/src/index.ts`, paired with `signCloudinaryUpload()` in `client/src/lib/api.ts` and a live probe UI in `client/src/App.tsx`.
3. **WCAG 2.2 AA `EvidencePostCard` Component**: Adds the contract `Post` interface (`client/src/types/post.ts`), semantic `EvidencePostCard` (`client/src/components/EvidencePostCard.tsx` using `<article className="evidence-card">`, `<header className="flex justify-between">`, `<h3>`, `<time dateTime>`, `<img loading="lazy" className="media-preview" alt>`, and `<button type="button" aria-pressed={verified}>` with zero `console.log`/`console.warn`), supporting styles in `client/src/index.css`, and a navbar toggle between `Full PostCard` and `EvidencePostCard` in `client/src/App.tsx`.

Inherited Homework 1 subsystems retained intact:
- **Shared Contract Layer (`@justice/shared`)**: TypeScript strict DTOs, allowed media MIME types, 15 MB size limit, Pusher event constants, and Zod validation schemas shared across client and server.
- **Backend (`@justice/server`)**: Express 5 + Mongoose 8 (`Post` and `Story` schemas with `timestamps: true` and `{ createdAt: -1 }`), `POST /api/v2/media/sign` short-lived (120s) signed direct upload (R2/S3 `PUT`, Cloudinary `POST`, HMAC-SHA256 `local-signed` fallback), and Pusher Cloud / local WebSocket protocol-7 relay.
- **Frontend (`@justice/client`)**: React 19 (`createRoot` + `StrictMode`) + Vite 6 + TypeScript Strict, Incident Stories Carousel with keyboard-accessible lightbox modal, native `FormData` upload with `XMLHttpRequest` progress bar and optimistic reconciliation, and `usePusherFeedSync` delta-sync hook.
- **Zero Legacy Debt Enforcement**: Automated audit script (`scripts/audit-legacy-debt.mjs`) ensuring zero GridFS libraries and zero dead `*.herokuapp.com` endpoints.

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
| Web Framework | `express` (`^5.1.0` / `5.3.0`) | Express 5 REST API (`/api/v2/*` and `/sign-cloudinary`) |
| MongoDB ODM | `mongoose` (`^8.13.2` / `8.24.15`) | `timestamps: true`, explicit `{ createdAt: -1 }` indexes |
| Firebase Admin Auth | `firebase-admin` (`^13.2.0` / `13.10.0`) | Verifies Firebase ID tokens in `requireFirebaseAuth` / `verifyFirebaseToken` |
| Cloudinary SDK | `cloudinary` (`^2.6.0` / `2.12.0`) | `cloudinary.utils.api_sign_request` for `POST /sign-cloudinary` (3600s TTL) and `mediaSigner.ts` |
| S3 / R2 Signing | `@aws-sdk/client-s3` (`^3.782.0` / `3.1197.0`) | `S3Client`, `PutObjectCommand` for R2 / S3 mode |
| S3 Presigner | `@aws-sdk/s3-request-presigner` (`^3.782.0` / `3.1197.0`) | `getSignedUrl` with 120s TTL |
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
24520225_NguyenBaoChinh_Lab06_HW4/
├── .env.example                                   # Safe local defaults & template for Cloudinary/R2/S3/Firebase/Pusher
├── .gitignore                                     # Ignores node_modules/, dist/, .env*, server/uploads/*, .mongodb-data/
├── package.json                                   # Root npm workspaces config & build/typecheck/audit scripts
├── package-lock.json                              # Locked dependency tree
├── PROJECT_STRUCTURE.md                           # Architecture, stack, directory tree, and symbol map (HW4)
├── project-rules.md                               # Engineering, security, TTL, and WCAG 2.2 AA rules (HW4)
├── AI_FAILURE_AUDIT.md                            # Audit of mitigated AI failure modes & residual risks (HW4)
├── TASK_DECOMPOSITION.md                          # Phase-by-phase WBS & HW4 Code Contract traceability matrix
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
│       ├── index.ts                               # Express 5 bootstrap; mounts /api/v2/* and /sign-cloudinary
│       ├── seed.ts                                # Idempotent initial #JusticeForHimassTanVuu stories & posts seed
│       ├── config/
│       │   ├── env.ts                             # Zod-validated environment configuration
│       │   └── db.ts                              # MongoDB connection + syncIndexes() for Post and Story
│       ├── models/
│       │   ├── Post.ts                            # Mongoose 8 Post schema (timestamps: true, index { createdAt: -1 })
│       │   └── Story.ts                           # Mongoose 8 Story schema (timestamps: true, index { createdAt: -1 })
│       ├── middleware/
│       │   ├── auth.ts                            # requireFirebaseAuth, verifyFirebaseToken alias (HTTP 401), signDevBearerToken()
│       │   ├── validate.ts                        # Generic Zod validateBody() middleware
│       │   └── errorHandler.ts                    # HttpError class & centralized Express 5 errorHandler
│       ├── services/
│       │   ├── mediaSigner.ts                     # R2/S3 PUT, Cloudinary POST, local-signed HMAC-SHA256 (120s TTL)
│       │   └── realtime.ts                        # Pusher Cloud trigger + local Pusher-protocol WS relay
│       └── routes/
│           ├── auth.ts                            # GET /api/v2/auth/me, POST /api/v2/auth/dev-token
│           ├── cloudinarySign.ts                  # [HW4] POST /sign-cloudinary (verifyFirebaseToken, folder 'evidence-feed', ttl 3600)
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
│       ├── index.css                              # Dark-theme WCAG 2.2 AA stylesheet + HW4 .evidence-card/.media-preview/.flex/.justify-between
│       ├── App.tsx                                # Feed state, Pusher handlers, 401 guard, HW4 TTL probe & EvidencePostCard toggle
│       ├── types/
│       │   └── post.ts                            # [HW4] Post contract interface (_id, username, mediaUrl, caption, mediaAlt?, createdAt)
│       ├── lib/
│       │   ├── firebase.ts                        # Modular Firebase Web Auth helpers (Google & Email/Password)
│       │   └── api.ts                             # Typed /api/v2/* client, XHR FormData upload & [HW4] signCloudinaryUpload()
│       ├── hooks/
│       │   ├── useAuth.tsx                        # AuthProvider / useAuth supporting Firebase & dev Bearer token
│       │   └── usePusherFeedSync.ts               # Delta-sync Pusher hook with StrictMode-safe init & cleanup
│       └── components/
│           ├── StoriesCarousel.tsx                # Horizontal carousel + keyboard-accessible lightbox modal
│           ├── PostCard.tsx                       # Full semantic WCAG 2.2 AA evidence card (Support, Comments, Save, Delete)
│           ├── EvidencePostCard.tsx               # [HW4] Contract WCAG 2.2 AA card (<article>, <time>, lazy <img>, aria-pressed button)
│           ├── PostComposer.tsx                   # Zod-validated upload form, live preview & progress bar
│           ├── AuthModal.tsx                      # Sign-in dialog (Firebase or Local Bearer Auth fallback)
│           └── AddStoryModal.tsx                  # Zod-validated story upload modal
└── evidence/                                      # Inherited HW1 verification evidence (HW4 browser screenshots pending Chrome remote debugging)
    ├── 00_cli_api_verification_log.txt            # CLI output: typecheck, audit:legacy, health, 401, sign, git log
    ├── 01_overview_and_pusher_connected.png       # HW1 overview UI & live Pusher connection
    ├── 02_auth_middleware_http_401.png            # HW1 UI proof of HTTP 401 rejection without Bearer token
    ├── 03_zod_validation_errors.png               # HW1 client-side Zod validation errors (role="alert")
    ├── 04_stories_carousel_modal.png              # HW1 Stories Carousel lightbox modal
    ├── 05_signed_formdata_upload_published.png    # HW1 signed FormData upload published & reconciled
    ├── 06_wcag_aria_pressed_and_comments.png      # HW1 WCAG aria-pressed, aria-expanded, and comments interaction
    ├── 07_pusher_realtime_delta_sync.png          # HW1 cross-tab real-time delta-sync without duplicates
    ├── 08_express5_mongoose8_health_indexes.png   # HW1 /api/v2/health JSON proving Express 5 & { createdAt: -1 }
    └── EVIDENCE_REPORT.md                         # HW1 verification summary report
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
- `middleware/auth.ts`:
  - `AuthenticatedUser`: Interface augmenting `Express.Request['user']`.
  - `signDevBearerToken()`: Dev-only HMAC-SHA256 Bearer token issuer (disabled in production).
  - `requireFirebaseAuth()`: Verifies Firebase Admin ID tokens or dev HMAC Bearer tokens outside production; rejects missing, malformed, empty, invalid, or expired headers with HTTP `401`.
  - `verifyFirebaseToken` *(HW4)*: Exact Code Contract alias exported directly as `export const verifyFirebaseToken = requireFirebaseAuth;`.
- `middleware/validate.ts`: `validateBody(schema)` validates `req.body` via `schema.safeParse()`, returning HTTP `400` with structured `issues` on failure.
- `middleware/errorHandler.ts`: Exports `HttpError` and centralized Express 5 `errorHandler`.
- `services/mediaSigner.ts`: `sanitizeObjectKey()`, `createSignedMediaUpload()` (120s TTL supporting `r2`/`s3`, `cloudinary`, `local-signed`), and `verifyLocalSignedUpload()` (`crypto.timingSafeEqual`).
- `services/realtime.ts`: `attachLocalPusherRelay(httpServer)` (Pusher-protocol 7 WebSocket relay) and `publishDeltaEvent(eventName, payload)`.
- `routes/auth.ts`: `authRouter` (`GET /me`, `POST /dev-token`).
- `routes/cloudinarySign.ts` *(HW4)*:
  - Constant `STRICT_EPHEMERAL_TTL_SECONDS = 3600`.
  - `POST /sign-cloudinary` protected by `verifyFirebaseToken` (HTTP `401` on invalid/missing token).
  - Signs `{ timestamp, folder: 'evidence-feed' }` with `cloudinary.utils.api_sign_request()` using `CLOUDINARY_API_SECRET` (with `env.LOCAL_SIGNING_SECRET` fallback for local dev).
  - Returns HTTP `200` JSON: `{ signature, timestamp, folder, apiKey, cloudName, ttl: 3600, expiresAt }`.
- `routes/media.ts`: `mediaRouter` (`POST /sign`, `POST /direct-upload`).
- `routes/posts.ts`: `postsRouter` with `serializePost()` (`GET /`, `POST /`, `POST /:id/like`, `POST /:id/comments`, `DELETE /:id` with author ownership check returning `403`).
- `routes/stories.ts`: `storiesRouter` with `serializeStory()` (`GET /`, `POST /`).
- `seed.ts`: `seedInitialEvidenceIfEmpty()` seeds 3 stories and 2 verified posts when collections are empty.
- `index.ts`: Express 5 entrypoint configuring `helmet`, `cors`, `express.json({ limit: '1mb' })`, static `/uploads`, `GET /api/v2/health`, `/api/v2/*` routers, `app.use('/', cloudinarySignRouter)` and `app.use('/api/v2/media', cloudinarySignRouter)` *(HW4)*, `errorHandler`, and `attachLocalPusherRelay`.

### Frontend (`client/src/`)
- `vite-env.d.ts`: Declares `/// <reference types="vite/client" />` for typed `import.meta.env`.
- `main.tsx`: Mounts `<StrictMode><AuthProvider><App /></AuthProvider></StrictMode>` using React 19 `createRoot`.
- `index.css`: WCAG 2.2 AA dark-mode design system plus HW4 utility/card classes (`.flex`, `.justify-between`, `.evidence-card`, `.media-preview`).
- `types/post.ts` *(HW4)*: Exports `Post` interface (`_id`, `username`, `mediaUrl`, `caption`, `mediaAlt?`, `createdAt`).
- `lib/firebase.ts`: Exports `isFirebaseConfigured`, `firebaseAuth`, `loginWithGoogle`, `loginWithEmail`, `registerWithEmail`, `logoutFirebase`.
- `lib/api.ts`: Exports `/api/v2/*` helpers, `uploadMediaWithProgress()`, and *(HW4)* `CloudinarySignContractResponse` + `signCloudinaryUpload(token)` issuing `POST /sign-cloudinary`.
- `hooks/useAuth.tsx`: `AuthProvider` & `useAuth` managing Firebase `onAuthStateChanged` and `sessionStorage`-backed dev Bearer sessions.
- `hooks/usePusherFeedSync.ts`: Subscribes to `PUSHER_EVENTS` with 1-tick deferred init (`StrictMode`-safe) and full cleanup.
- `components/StoriesCarousel.tsx`: Horizontal carousel with accessible lightbox modal (`role="dialog"`, `aria-modal="true"`, `ArrowLeft`/`ArrowRight`/`Escape`).
- `components/PostCard.tsx`: Full semantic WCAG 2.2 AA evidence card (Support, Comments, Save, Delete).
- `components/EvidencePostCard.tsx` *(HW4)*: Exports `EvidencePostCard: React.FC<PostCardProps>` rendering `<article className="evidence-card" aria-labelledby={...}>`, `<header className="flex justify-between">`, `<h3>`, `<time dateTime={post.createdAt}>`, `<img src={post.mediaUrl} alt={post.mediaAlt || post.caption} loading="lazy" className="media-preview" />`, caption `<p>`, and `<button type="button" aria-pressed={verified}>` toggling `"Verify Evidence"` / `"Evidence Verified"`.
- `components/PostComposer.tsx`: Zod-validated upload form, live preview, and `role="progressbar"`.
- `components/AuthModal.tsx`: Dual-mode sign-in modal (Firebase or Local Bearer Auth).
- `components/AddStoryModal.tsx`: Zod-validated modal for signing and publishing incident stories.
- `App.tsx`: Coordinates feed state, Pusher delta handlers, optimistic updates, `Test 401 Guard`, and *(HW4)* `cloudinaryContract` / `useContractCard` states, `handleSignCloudinaryContract()`, navbar buttons (`"Sign Cloudinary (TTL 3600s)"` and `"Card: Full PostCard"` / `"Card: EvidencePostCard"` toggle), JSON signature display `<section role="status" aria-live="polite">`, and conditional `EvidencePostCard` rendering.

---

## 5. API Endpoint & Real-Time Event Summary

| Method & Path | Auth | Validation / TTL | Pusher Delta Event |
| :--- | :--- | :--- | :--- |
| `GET /api/v2/health` | Public | — | — |
| `GET /api/v2/auth/me` | Bearer (`401`) | — | — |
| `POST /api/v2/auth/dev-token` | Public (dev only; `403` in prod) | `DevSignInSchema` | — |
| `POST /sign-cloudinary` *(HW4)* | `verifyFirebaseToken` (`401`) | `folder: 'evidence-feed'`, **`ttl: 3600`** | — |
| `POST /api/v2/media/sign-cloudinary` *(HW4)* | `verifyFirebaseToken` (`401`) | `folder: 'evidence-feed'`, **`ttl: 3600`** | — |
| `POST /api/v2/media/sign` | Bearer (`401`) | `MediaSignRequestSchema`, `ttl: 120` | — |
| `POST /api/v2/media/direct-upload` | HMAC Signature (`403` invalid/expired) | Required signed fields + `file` | — |
| `GET /api/v2/posts` | Public | — | — |
| `POST /api/v2/posts` | Bearer (`401`) | `CreatePostSchema` | `post:created` |
| `POST /api/v2/posts/:id/like` | Bearer (`401`) | Valid Mongo `ObjectId` | `post:liked` |
| `POST /api/v2/posts/:id/comments` | Bearer (`401`) | `CreateCommentSchema` | `post:commented` |
| `DELETE /api/v2/posts/:id` | Bearer (`401`) + Owner (`403`) | Valid Mongo `ObjectId` | `post:deleted` |
| `GET /api/v2/stories` | Public | — | — |
| `POST /api/v2/stories` | Bearer (`401`) | `CreateStorySchema` | `story:created` |
