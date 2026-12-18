# Project Rules — Lab 06 Exercise 1 (`24520225_NguyenBaoChinh_Lab06_EX1`)

This document defines the mandatory architectural, security, and coding standards for **`24520225_NguyenBaoChinh_Lab06_EX1`**. Every change across `server/` and `client/` must comply with these rules.

---

## 1. Media Architecture — Zero-GridFS Policy (Exercise 1.1)

- **DO NOT** install or use `gridfs-stream`, `multer-gridfs-storage`, or store binary files/blobs in MongoDB.
- **MUST** enforce the **3-Step Presigned Direct-Upload** pipeline for post media:
  1. **Pre-Signed Request**: Client sends metadata (`contentType`, `byteSize`) with a Firebase Bearer ID Token to `POST /api/v2/media/sign`.
  2. **Direct Binary Transport**: Client calls `fetch(signed.uploadUrl, { method: 'PUT', headers: { 'Content-Type': selectedFile.type }, body: selectedFile })` to upload binary data directly to R2/S3.
  3. **Lightweight Metadata Persistence**: Client sends only lightweight JSON `{ caption, mediaUrl }` to `POST /api/v2/posts`.

---

## 2. Presigned Storage & Short-Lived URL Scoping (Exercise 1.2)

- **Isolate Storage Credentials**: `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`, and `STORAGE_ENDPOINT` must remain strictly on the backend (`server/src/config/storage.ts`). Never expose them with a `VITE_` prefix or send them to `client/`.
- **Bind `PutObjectCommand` Signature**: Every Presigned PUT URL must explicitly bind `Bucket`, `Key`, `ContentType`, and `ContentLength` inside `PutObjectCommand`.
- **Short-Lived Expiration (`<= 300s`)**: `PRESIGNED_URL_EXPIRES_IN` must never exceed `300` seconds (currently `300`).
- **MIME & Size Whitelist**:
  - Allow only `ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp']`.
  - Cap maximum file size at `MAX_MEDIA_FILE_SIZE = 5 * 1024 * 1024` (5MB).
- **Per-User Object Key Namespace**: Prefix object keys with the authenticated user's UID and a random UUID (`uploads/${authorUid}/${Date.now()}-${randomUUID()}.${ext}`) to prevent overwrites or key guessing.

---

## 3. Multer Vulnerability Patching & Ingestion Hardening (Exercise 1.2)

- **Minimum Multer Version**: `server/package.json` must pin `multer >= 2.3.0` (`multer@2.5.0` currently installed) to patch `GHSA-qvfw-j98x-7q72`.
- **Memory-Only Handling for Small Proxied Uploads**: When processing uploads on the backend (such as `/api/v2/media/avatar`), use `multer.memoryStorage()` with `limits: { fileSize: MAX_MEDIA_FILE_SIZE, files: 1 }`; never write temporary files to server disk.
- **Mandatory Binary Magic Bytes Check**: Never trust the `Content-Type` header or filename extension alone. All Multer-ingested files must pass `detectImageMagicBytes()` and `validateAvatarMagicBytes()` in `server/src/middleware/avatarUpload.ts` to verify true binary headers:
  - JPEG: `FF D8 FF`
  - PNG: `89 50 4E 47 0D 0A 1A 0A`
  - WebP: `RIFF` (bytes 0–3) and `WEBP` (bytes 8–11)

---

## 4. Mongoose 8 Hygiene & Database Indexing (Exercise 1.2)

- **Eliminate Legacy Mongoose Patterns**: Use `await mongoose.connect(mongoUri)` in `server/src/config/db.ts`. **DO NOT** pass Mongoose 5 callbacks or deprecated flags (`useNewUrlParser`, `useUnifiedTopology`).
- **Strict Schema Definition (`server/src/models/Post.ts`)**:
  - Maintain `authorUid`, `caption` (`maxlength: 2000`), optional `mediaUrl`, and `{ timestamps: true }`.
  - Keep indexes supporting `.sort({ createdAt: -1 })` queries:
    - `postSchema.index({ authorUid: 1, createdAt: -1 })`
    - `postSchema.index({ createdAt: -1 })`
- **Bounded Read Queries**: `GET /api/v2/posts` must use `.sort({ createdAt: -1 }).limit(50).lean()` to prevent unbounded collection scans and unnecessary Mongoose document hydration.

---

## 5. Express 5 Native Async Error Handling & Payload Limits

- **No Redundant `try/catch` in Route Handlers**: With Express 5 (`express@^5.3.0`), rejected promises from `async` route handlers automatically forward to `globalErrorHandler` (`server/src/middleware/errorHandler.ts`).
- **Terminal Global Error Handler**: `app.use(globalErrorHandler)` must be registered last in `server/src/index.ts`, explicitly handling `multer.MulterError` (HTTP `400`) and general errors.
- **JSON Payload Cap**: Keep `app.use(express.json({ limit: '100kb' }))` to enforce lightweight metadata-only payloads.

---

## 6. Authentication & Runtime Schema Validation

- **Firebase Bearer Token Enforcement**: All write or upload-signing endpoints (`POST /api/v2/media/sign`, `POST /api/v2/media/avatar`, `POST /api/v2/posts`) must pass through `requireFirebaseAuth` (`server/src/middleware/auth.ts`).
- **Server-Derived `authorUid`**: Always read `authorUid` from `req.user!.uid` after `verifyIdToken(idToken)`; never accept `authorUid` from `req.body`.
- **Zod Boundary Validation**:
  - Backend validates incoming payloads via `signRequestSchema` and `createPostSchema`.
  - Frontend validates API JSON responses via `postSchema` and `postsListSchema` (`client/src/types/post.ts`, `client/src/App.tsx`).

---

## 7. TypeScript Strict, ESM & React 19 Standards

- **Backend (`server/tsconfig.json`)**:
  - ESM enabled (`"type": "module"`, `"module": "NodeNext"`, `"moduleResolution": "NodeNext"`).
  - `"strict": true` and `"noUncheckedIndexedAccess": true`.
  - Relative imports inside `server/src/` must include `.js` extensions (e.g., `'../config/storage.js'`).
- **Frontend (`client/tsconfig.app.json`)**:
  - Use React 19 `createRoot` (`client/src/main.tsx`) and Firebase Modular SDK (`client/src/config/firebase.ts`).
  - Comply with `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noUnusedLocals`, and `noUnusedParameters` (use `import { type ... }` for type-only imports).
  - All `fetch` calls inside `useEffect` must use an `AbortController` cleanup (`client/src/App.tsx`).
  - Form UI must preserve `useId()` `htmlFor`/`id` bindings, `role="alert"` on error messages, and disable submit while `submitting === true`.

---

## 8. Git & Secrets Hygiene

- **Never Commit Secrets or Build Artifacts**: `.env`, `.env.local`, `.env.*.local`, `node_modules/`, `dist/`, and `.DS_Store` must remain ignored in `.gitignore`. Always inspect `git status --short` before committing.
- **Pre-Commit Verification**:
  - Backend: `cd server && npm run build && npm list multer`
  - Frontend: `cd client && npx tsc --noEmit && npm run build`
