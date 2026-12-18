# AI Failure Audit — Lab 06 Exercise 1 (`24520225_NguyenBaoChinh_Lab06_EX1`)

This audit evaluates common AI-generated code failure modes for Media Upload + Express/Mongoose/React applications, cross-checked directly against the actual codebase in `server/` and `client/`, along with residual production hardening risks.

---

## 1. Summary Matrix

| ID | AI Failure Mode | Severity | Status | Codebase Reference |
| :--- | :--- | :--- | :--- | :--- |
| **AF-01** | Legacy GridFS Hallucination (`gridfs-stream`, `multer-gridfs-storage`) | Critical | **Mitigated** | `server/package.json`, `server/src/config/storage.ts`, `client/src/components/DirectMediaUpload.tsx` |
| **AF-02** | Mongoose 5 Legacy Options & Callbacks (`useNewUrlParser`, `useUnifiedTopology`) | High | **Mitigated** | `server/src/config/db.ts` |
| **AF-03** | Express 4 Async Error Swallowing / `try-catch` Boilerplate | High | **Mitigated** | `server/src/routes/*.ts`, `server/src/middleware/errorHandler.ts`, `server/src/index.ts` |
| **AF-04** | Vulnerable Multer v1 (`GHSA-qvfw-j98x-7q72`) & MIME/Extension Spoofing | Critical | **Mitigated** | `server/package.json` (`multer@2.5.0`), `server/src/middleware/avatarUpload.ts` |
| **AF-05** | Over-Scoped or Long-Lived Presigned URLs | High | **Mitigated** | `server/src/config/storage.ts` |
| **AF-06** | Missing Database Indexes for Sorted Feed Queries | Medium | **Mitigated** | `server/src/models/Post.ts` |
| **AF-07** | Client Secret Leakage, Unvalidated JSON & Uncancelled Fetches | High | **Mitigated** | `server/.env.example`, `client/src/types/post.ts`, `client/src/App.tsx` |
| **AF-08** | Tooling & Strict TS/ESM Pitfalls (`create-vite` TTY hang, `NodeNext` `.js`, `verbatimModuleSyntax`) | Medium | **Observed & Handled** | `server/tsconfig.json`, `client/tsconfig.app.json`, build verification |
| **AF-09** | Production Hardening Gaps (Firebase token error status, `mediaUrl` origin check, lazy S3 init, avatar upload persistence, client login UI) | Medium | **Residual Risk** | `server/src/middleware/auth.ts`, `server/src/routes/posts.routes.ts`, `server/src/config/storage.ts`, `server/src/routes/media.routes.ts`, `client/src/App.tsx` |

---

## 2. Detailed Analysis of Mitigated & Handled Failure Modes

### AF-01: Legacy GridFS Hallucination (Storing Binary Files in MongoDB)
- **Typical AI Failure**: Installing `gridfs-stream` or `multer-gridfs-storage`, streaming uploaded binaries through the Express server into MongoDB, causing memory pressure, event-loop blocking, and database bloat.
- **Mitigation in This Repo**:
  - `server/package.json` contains zero GridFS dependencies.
  - `client/src/components/DirectMediaUpload.tsx` implements the 3-step Direct-Upload flow: (1) `POST /api/v2/media/sign` → (2) `PUT signed.uploadUrl` directly to S3/R2 → (3) `POST /api/v2/posts` persisting only `{ caption, mediaUrl }` in MongoDB.

### AF-02: Mongoose 5 Legacy Options & Callbacks
- **Typical AI Failure**: Passing `{ useNewUrlParser: true, useUnifiedTopology: true }` or callback functions into `mongoose.connect(...)`, which breaks or fails type-checking on Mongoose 8 (`^8.24.15`).
- **Mitigation in This Repo**: `server/src/config/db.ts` uses clean `await mongoose.connect(mongoUri)` with no legacy options or callbacks.

### AF-03: Express 4 Async Error Handling Patterns
- **Typical AI Failure**: Repeating `try/catch` boilerplate in every route or leaving rejected async promises unhandled.
- **Mitigation in This Repo**:
  - Uses Express 5 (`express@^5.3.0`), allowing `async` route handlers in `server/src/routes/media.routes.ts` and `server/src/routes/posts.routes.ts` without `try/catch` wrappers.
  - `globalErrorHandler` (`server/src/middleware/errorHandler.ts`) is mounted at the end of `server/src/index.ts` to catch all rejected promises and `multer.MulterError` instances.

### AF-04: Multer CVE (`GHSA-qvfw-j98x-7q72`) & File Extension Spoofing
- **Typical AI Failure**: Installing vulnerable `multer@1.x`, writing uploads to local `uploads/` directories, or trusting `file.mimetype` / filename extensions (allowing `.exe`/`.sh`/`.js` files renamed to `.png`).
- **Mitigation in This Repo**:
  - Installed `multer@^2.3.0` (`multer@2.5.0` verified via `npm list multer`).
  - `avatarMemoryUpload` (`server/src/middleware/avatarUpload.ts`) uses `multer.memoryStorage()` with `limits: { fileSize: 5 * 1024 * 1024, files: 1 }`.
  - `detectImageMagicBytes()` inspects actual binary headers for JPEG (`FF D8 FF`), PNG (`89 50 4E 47 0D 0A 1A 0A`), and WebP (`RIFF` + `WEBP`) before proceeding.

### AF-05: Over-Scoped or Long-Lived Presigned URLs
- **Typical AI Failure**: Generating presigned URLs without `ContentType`/`ContentLength` constraints or with long expirations (`3600s` / `86400s`), enabling arbitrary file uploads or prolonged URL abuse.
- **Mitigation in This Repo**: `createPresignedUploadUrl()` (`server/src/config/storage.ts`) restricts MIME types to `ALLOWED_IMAGE_MIMES`, binds `ContentType` and `ContentLength` in `PutObjectCommand`, and sets `PRESIGNED_URL_EXPIRES_IN = 300` (`<= 300s`).

### AF-06: Missing Database Indexes for `.sort({ createdAt: -1 })`
- **Typical AI Failure**: Querying `.sort({ createdAt: -1 })` without schema indexes, causing full collection scans (`COLLSCAN`) as data grows.
- **Mitigation in This Repo**: `server/src/models/Post.ts` defines `timestamps: true`, compound index `{ authorUid: 1, createdAt: -1 }`, and index `{ createdAt: -1 }`.

### AF-07: Client Secret Leakage, Unvalidated JSON & Uncancelled Fetches
- **Typical AI Failure**: Placing S3/R2 keys in client `.env` files, trusting unvalidated `res.json() as Post[]` casts, and omitting `AbortController` cleanup in `useEffect`.
- **Mitigation in This Repo**:
  - S3/R2 credentials live solely in `server/.env` (both `.env` and `.env.local` are blocked by `.gitignore`).
  - `client/src/App.tsx` cleans up fetches with `AbortController` and validates payloads with `postsListSchema.safeParse(raw)`; `DirectMediaUpload.tsx` validates created posts with `postSchema.safeParse(rawPost)`.

### AF-08: Tooling & Strict TypeScript / ESM Pitfalls
- **Observed Issues Handled During Build**:
  - `create-vite@9.4.1` enters interactive TTY prompts unless invoked with `--no-immediate --no-interactive`.
  - Backend `"moduleResolution": "NodeNext"` requires explicit `.js` extensions on relative imports in `server/src/`.
  - Frontend `verbatimModuleSyntax` and `erasableSyntaxOnly` (TypeScript `~7.0.2`) require explicit `type` modifiers on type-only imports (`import { type ChangeEvent, type FormEvent }`).
- **Outcome**: Both `cd server && npm run build` and `cd client && npx tsc --noEmit && npm run build` exit with code `0`.

---

## 3. Residual Risks & Production Hardening Recommendations (`AF-09`)

The items below reflect the exact current implementation (appropriate for Lab 06 scope, recommended for hardening before production deployment):

1. **HTTP Status Mapping for Invalid/Expired Firebase Tokens (`server/src/middleware/auth.ts`)**:
   - *Current State*: `requireFirebaseAuth` awaits `getAuth().verifyIdToken(idToken)` without catching Firebase Auth verification errors; rejected promises fall through to `globalErrorHandler` and return HTTP `500` instead of `401`.
   - *Recommendation*: Catch `firebase-admin/auth` verification errors and respond with HTTP `401 Unauthorized` (or assign `statusCode = 401`).
2. **Origin/Prefix Enforcement on `mediaUrl` in `POST /api/v2/posts` (`server/src/routes/posts.routes.ts`)**:
   - *Current State*: `createPostSchema` validates `mediaUrl: z.string().url().optional()`, without verifying that the URL originates from `STORAGE_PUBLIC_CDN_URL` or `uploads/${req.user!.uid}/...`.
   - *Recommendation*: Add a Zod `.refine()` check ensuring `mediaUrl` starts with `STORAGE_PUBLIC_CDN_URL`.
3. **Module-Load Initialization Order of `s3Client` (`server/src/config/storage.ts`)**:
   - *Current State*: `s3Client` is instantiated at module evaluation time, relying on `import 'dotenv/config'` being imported first in `server/src/index.ts`.
   - *Recommendation*: Wrap `s3Client` in a lazy getter `getS3Client()` if `storage.ts` will be imported standalone in unit tests.
4. **Avatar Endpoint Does Not Yet Persist Buffer to R2/S3 (`server/src/routes/media.routes.ts`)**:
   - *Current State*: `POST /api/v2/media/avatar` verifies Multer limits and binary magic bytes and returns `{ message, size, authorUid }` without uploading the verified buffer to R2/S3.
   - *Recommendation*: Issue a `PutObjectCommand` using the `detectedMime` returned by `detectImageMagicBytes()` when integrating user profile avatars.
5. **No Built-In Firebase Sign-In UI in Client (`client/src/App.tsx`)**:
   - *Current State*: `DirectMediaUpload.tsx` checks `auth.currentUser` and displays `"You must sign in with Firebase before uploading."` if unauthenticated, while `App.tsx` does not render a Firebase login form.
   - *Recommendation*: Add an auth bar wired to `onAuthStateChanged(auth, ...)` and `signInWithEmailAndPassword` / `signInWithPopup` for interactive browser testing.
