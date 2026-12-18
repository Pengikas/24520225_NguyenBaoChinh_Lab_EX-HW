# Task Decomposition — Lab 06 Exercise 1 (`24520225_NguyenBaoChinh_Lab06_EX1`)

Work Breakdown Structure (WBS) from an empty workspace through completion of **Exercise 1.2** (backend), **Exercise 1.1** (frontend), build verification, and project documentation, aligned with the 4 local git commits.

---

## 1. Phase Overview

| Phase | Scope | Git Commit | Status |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Initialize Git, `.gitignore`, and `server/` scaffold (Express 5 + Mongoose 8 + Multer >= 2.3.0) | `37a2afc` | Done |
| **Phase 1** | Exercise 1.2 (Part A): Mongoose 8 clean connection, indexed `Post` schema, Firebase Auth | `aceb8a3` | Done |
| **Phase 2** | Exercise 1.2 (Part B): Presigned R2/S3 API, Multer 2.5.0 + Magic Bytes, Routes & Express 5 Error Handler | `7618c61` | Done |
| **Phase 3** | Exercise 1.1: Standalone React 19 + Vite client & 3-Step Direct-Upload Pipeline | `ac8de39` | Done |
| **Phase 4** | Final Verification (`tsc`, `vite build`, `npm list multer`, `git log`) & English documentation | Working tree (docs) | Done |

---

## 2. Detailed Task Breakdown

### Phase 0 — Git Initialization & Backend Scaffold (`37a2afc`)
- **Task 0.1 — Root Git & `.gitignore`**:
  - Initialize repository (`git init`).
  - Create `.gitignore` excluding `node_modules/`, `dist/`, `.env`, `.env.local`, `.env.*.local`, and `.DS_Store`.
- **Task 0.2 — Initialize `server/` & Install Dependencies (Zero-GridFS)**:
  - Create `server/src/{config,models,middleware,routes}`.
  - Install runtime dependencies: `express@^5.1.0`, `mongoose@^8.13.0`, `cors`, `dotenv`, `zod`, `firebase-admin`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `multer@^2.3.0` (resolved to `multer@2.5.0`).
  - Install dev dependencies: `typescript`, `tsx`, `@types/node`, `@types/express`, `@types/cors`, `@types/multer`.
  - Verify `npm list multer` `>= 2.3.0` and ensure neither `gridfs-stream` nor `multer-gridfs-storage` is installed.
- **Task 0.3 — Configure ESM & Scripts (`server/package.json`)**:
  - Set `"type": "module"` and configure `dev`, `build`, and `start` scripts.
- **Task 0.4 — Strict TypeScript Config (`server/tsconfig.json`)**:
  - Set `target: ES2022`, `module: NodeNext`, `moduleResolution: NodeNext`, `strict: true`, `noUncheckedIndexedAccess: true`.
- **Task 0.5 — Backend Environment Files (`server/.env.example` & `server/.env`)**:
  - Create `.env.example` with MongoDB, R2/S3, and `FIREBASE_PROJECT_ID` placeholders; copy to local `.env`.
  - Commit 1: `chore: init git repo, gitignore and Express 5 backend with Mongoose 8 and Multer >= 2.3.0`.

### Phase 1 — Exercise 1.2 (Part A): Database, Model & Auth (`aceb8a3`)
- **Task 1.1 — Clean Mongoose 8 Connection (`server/src/config/db.ts`)**:
  - Implement `connectDatabase()` with `await mongoose.connect(mongoUri)`, omitting Mongoose 5 callbacks and legacy flags (`useNewUrlParser`, `useUnifiedTopology`).
- **Task 1.2 — Indexed `Post` Schema (`server/src/models/Post.ts`)**:
  - Define `authorUid`, `caption`, `mediaUrl`, and `timestamps: true`.
  - Add compound index `{ authorUid: 1, createdAt: -1 }` and index `{ createdAt: -1 }`.
- **Task 1.3 — Firebase Bearer Token Auth (`server/src/middleware/auth.ts`)**:
  - Initialize `firebase-admin/app` and export `AuthenticatedRequest` and `requireFirebaseAuth` verifying `Authorization: Bearer <idToken>`.
  - Commit 2: `feat(ex1.2): add Mongoose 8 clean connection, indexed Post schema and Firebase Bearer auth`.

### Phase 2 — Exercise 1.2 (Part B): Presigner, Multer Guard & Express 5 Routes (`7618c61`)
- **Task 2.1 — Presigned S3/R2 Storage Config (`server/src/config/storage.ts`)**:
  - Define `MAX_MEDIA_FILE_SIZE = 5MB`, `PRESIGNED_URL_EXPIRES_IN = 300`, and `ALLOWED_IMAGE_MIMES`.
  - Implement `createPresignedUploadUrl()` binding `ContentType` and `ContentLength` into `PutObjectCommand`.
- **Task 2.2 — Multer Memory Upload & Magic Bytes (`server/src/middleware/avatarUpload.ts`)**:
  - Implement `avatarMemoryUpload` (`multer.memoryStorage()`, `limits.fileSize <= 5MB`, `files: 1`).
  - Implement `detectImageMagicBytes()` and `validateAvatarMagicBytes()` for JPEG, PNG, and WebP headers.
- **Task 2.3 — Media Router (`server/src/routes/media.routes.ts`)**:
  - `POST /api/v2/media/sign` (Zod `signRequestSchema` + `requireFirebaseAuth` + `createPresignedUploadUrl`).
  - `POST /api/v2/media/avatar` (`requireFirebaseAuth` + `avatarMemoryUpload.single('avatar')` + `validateAvatarMagicBytes`).
- **Task 2.4 — Posts Router (`server/src/routes/posts.routes.ts`)**:
  - `GET /api/v2/posts` (`.sort({ createdAt: -1 }).limit(50).lean()`).
  - `POST /api/v2/posts` (`requireFirebaseAuth` + Zod `createPostSchema` + `PostModel.create`).
- **Task 2.5 — Express 5 Global Error Handler (`server/src/middleware/errorHandler.ts`)**:
  - Handle `multer.MulterError` (HTTP `400`) and rejected async promises automatically forwarded by Express 5.
- **Task 2.6 — Server Entrypoint (`server/src/index.ts`)**:
  - Wire `cors()`, `express.json({ limit: '100kb' })`, `/api/v2/media`, `/api/v2/posts`, `globalErrorHandler`, and `bootstrap()`.
  - Verify `cd server && npm run build` exits `0`.
  - Commit 3: `feat(ex1.2): implement presigned R2/S3 signing API, Multer 2.3+ magic-byte guard and Express 5 error handler`.

### Phase 3 — Exercise 1.1: Standalone React 19 Client (`ac8de39`)
- **Task 3.1 — Scaffold Vite + React 19 + TS (`client/`)**:
  - Run `create-vite@latest client --template react-ts --no-immediate --no-interactive`; install `react@19`, `react-dom@19`, `firebase`, `zod`, `@types/react@19`, `@types/react-dom@19`.
  - Create `client/.env.example` and copy to `client/.env.local`.
- **Task 3.2 — Entry & Firebase Modular SDK (`client/src/main.tsx`, `client/src/config/firebase.ts`)**:
  - Use React 19 `createRoot` and initialize `getAuth(firebaseApp)` from `VITE_FIREBASE_*` env vars.
- **Task 3.3 — Zod Post Contract (`client/src/types/post.ts`)**:
  - Define `postSchema` and `Post` type.
- **Task 3.4 — 3-Step Direct-Upload Component (`client/src/components/DirectMediaUpload.tsx`)**:
  - Validate file MIME and `<= 5MB` size on the client.
  - Execute sequentially: (1) `POST /api/v2/media/sign` → (2) `PUT signed.uploadUrl` → (3) `POST /api/v2/posts`.
- **Task 3.5 — Feed & Styling (`client/src/App.tsx`, `client/src/App.css`)**:
  - Fetch posts with `AbortController`, validate via `postsListSchema`, and update feed optimistically via `handlePostCreated`.
  - Verify `cd client && npx tsc --noEmit && npm run build` exits `0` (`125 modules transformed`).
  - Commit 4: `feat(ex1.1): add standalone React 19 client with 3-step presigned direct-upload pipeline`.

### Phase 4 — Final Verification & Documentation
- **Task 4.1 — Full Build & Git Verification**:
  - Backend build (`tsc`): exit `0`.
  - Multer version (`npm list multer`): `multer@2.5.0`.
  - Frontend typecheck & bundle (`npx tsc --noEmit && npm run build`): exit `0`.
  - Git history (`git log --oneline`): 4 commits (`37a2afc`, `aceb8a3`, `7618c61`, `ac8de39`).
- **Task 4.2 — Generate English Project Documentation**:
  - Author `PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, and `TASK_DECOMPOSITION.md` at the repository root.

---

## 3. Requirements Traceability Matrix

| Requirement (Exercise 1.1 & 1.2) | Task ID | Implementing File & Symbol | Commit |
| :--- | :--- | :--- | :--- |
| Remove `gridfs-stream` / `multer-gridfs-storage` | Task 0.2 | `server/package.json` (no GridFS packages) | `37a2afc` |
| 1. Pre-Signed Request | Task 2.3, 3.4 | `media.routes.ts` (`POST /sign`), `DirectMediaUpload.tsx` | `7618c61`, `ac8de39` |
| 2. Direct Binary Transport | Task 3.4 | `DirectMediaUpload.tsx` (`fetch(signed.uploadUrl, { method: 'PUT' })`) | `ac8de39` |
| 3. Lightweight Metadata Persistence | Task 2.4, 3.4 | `posts.routes.ts` (`POST /`), `DirectMediaUpload.tsx` | `7618c61`, `ac8de39` |
| Clean Mongoose 8 connection (no legacy flags) | Task 1.1 | `server/src/config/db.ts` (`connectDatabase`) | `aceb8a3` |
| Express 5 native async error handling | Task 2.3–2.6 | `media.routes.ts`, `posts.routes.ts`, `errorHandler.ts` (`globalErrorHandler`) | `7618c61` |
| Post schema + compound index for `.sort({ createdAt: -1 })` | Task 1.2, 2.4 | `server/src/models/Post.ts` (`PostModel`), `posts.routes.ts` (`GET /`) | `aceb8a3`, `7618c61` |
| Short-lived Presigned URL (`ContentType`, `expiresIn <= 300`) | Task 2.1 | `server/src/config/storage.ts` (`createPresignedUploadUrl`, `PRESIGNED_URL_EXPIRES_IN = 300`) | `7618c61` |
| Multer `>= 2.3.0` (`GHSA-qvfw-j98x-7q72`) + `memoryStorage()` | Task 0.2, 2.2 | `server/package.json` (`multer@2.5.0`), `avatarUpload.ts` (`avatarMemoryUpload`) | `37a2afc`, `7618c61` |
| Ingestion hardening (`<= 5MB` + Magic Bytes check) | Task 2.2 | `avatarUpload.ts` (`detectImageMagicBytes`, `validateAvatarMagicBytes`) | `7618c61` |
