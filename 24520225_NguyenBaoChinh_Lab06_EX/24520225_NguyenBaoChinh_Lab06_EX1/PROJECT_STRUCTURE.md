# Project Structure — Lab 06 Exercise 1 (`24520225_NguyenBaoChinh_Lab06_EX1`)

## 1. Project Overview

Standalone project for **Lab 06 — Exercise 1** (fulfilling **Exercise 1.1** and **Exercise 1.2**), implementing a decoupled Backend & Frontend architecture for a **Presigned Direct-Upload** workflow to Object Storage (Cloudflare R2 / AWS S3), combining **Express 5**, **Mongoose 8**, **Firebase Auth**, **Zod**, and **Multer >= 2.3.0** with **binary magic bytes** validation.

---

## 2. Tech Stack & Actual Versions

### Backend (`server/package.json`)
| Component | Package / Declared Version | Notes |
| :--- | :--- | :--- |
| Runtime / Module | Node.js `v24.18.0`, `"type": "module"` | ESM (`NodeNext`) |
| Web Framework | `express` (`^5.3.0`) | Native async error forwarding |
| ODM & Database | `mongoose` (`^8.24.15`) | Clean `mongoose.connect()` without legacy flags |
| Object Storage & Presigner | `@aws-sdk/client-s3` (`^3.1193.0`), `@aws-sdk/s3-request-presigner` (`^3.1193.0`) | S3 / Cloudflare R2 `PutObject` presigning |
| Multipart Upload | `multer` (`^2.5.0`, installed `2.5.0`) | `>= 2.3.0` (patches `GHSA-qvfw-j98x-7q72`), `memoryStorage()` |
| Authentication | `firebase-admin` (`^14.7.0`) | Verifies Firebase Bearer ID Tokens |
| Validation | `zod` (`^4.6.7`) | Request payload validation |
| Middleware & Env | `cors` (`^2.8.6`), `dotenv` (`^18.0.10`) | CORS + JSON `100kb` payload limit |
| TypeScript & Tooling | `typescript` (`^7.1.2`), `tsx` (`^4.23.16`) | `strict: true`, `noUncheckedIndexedAccess: true` |

### Frontend (`client/package.json`)
| Component | Package / Declared Version | Notes |
| :--- | :--- | :--- |
| UI Library | `react` (`^19.3.1`), `react-dom` (`^19.3.1`) | React 19 `createRoot` |
| Bundler & Dev Server | `vite` (`^8.4.3`), `@vitejs/plugin-react` (`^6.3.1`) | `react-ts` template |
| Auth SDK | `firebase` (`^13.5.1`) | Firebase Modular SDK (`firebase/app`, `firebase/auth`) |
| Validation | `zod` (`^4.6.7`) | Client-side response parsing (`postSchema`) |
| TypeScript & Linter | `typescript` (`~7.0.2`), `oxlint` (`^1.97.0`) | `tsc -b && vite build`, `verbatimModuleSyntax`, `erasableSyntaxOnly` |

---

## 3. Actual Directory Tree

```text
24520225_NguyenBaoChinh_Lab06_EX1/
├── .gitignore                         # Ignores node_modules/, dist/, .env, .env.local, .env.*.local, .DS_Store
├── PROJECT_STRUCTURE.md               # Project architecture & structure reference
├── project-rules.md                   # Mandatory engineering & security rules
├── AI_FAILURE_AUDIT.md                # Audit of AI failure modes & residual risks
├── TASK_DECOMPOSITION.md              # Phased work breakdown & traceability matrix
├── server/                            # Backend: Express 5 + Mongoose 8 + Presigner + Multer 2.5.0
│   ├── .env.example                   # Backend environment variable template
│   ├── .env                           # Local environment variables (gitignored)
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts                   # Express 5 entry point + CORS + JSON 100kb + routes + globalErrorHandler
│       ├── config/
│       │   ├── db.ts                  # Mongoose 8 MongoDB connection (connectDatabase)
│       │   └── storage.ts             # S3Client & createPresignedUploadUrl (expiresIn <= 300)
│       ├── models/
│       │   └── Post.ts                # postSchema, PostDocument, PostModel + compound index
│       ├── middleware/
│       │   ├── auth.ts                # requireFirebaseAuth (Firebase Bearer ID Token)
│       │   ├── avatarUpload.ts        # avatarMemoryUpload + detectImageMagicBytes + validateAvatarMagicBytes
│       │   └── errorHandler.ts        # globalErrorHandler (Express 5 + MulterError)
│       └── routes/
│           ├── media.routes.ts        # POST /api/v2/media/sign & POST /api/v2/media/avatar
│           └── posts.routes.ts        # GET /api/v2/posts & POST /api/v2/posts
└── client/                            # Standalone Frontend: React 19 + Vite 8 + TypeScript strict
    ├── .env.example                   # Vite environment variable template (VITE_*)
    ├── .env.local                     # Local environment variables (gitignored)
    ├── .gitignore
    ├── .oxlintrc.json
    ├── README.md
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── tsconfig.json
    ├── tsconfig.app.json
    ├── tsconfig.node.json
    ├── vite.config.ts
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── main.tsx                   # React 19 createRoot
        ├── App.tsx                    # Fetches posts & renders feed + DirectMediaUpload
        ├── App.css                    # Minimal UI styling
        ├── assets/                    # Default Vite template assets
        ├── config/
        │   └── firebase.ts            # Initializes Firebase Modular SDK & exports auth
        ├── types/
        │   └── post.ts                # postSchema (Zod) & Post type
        └── components/
            └── DirectMediaUpload.tsx  # Executes the full 3-step Direct-Upload flow
```

---

## 4. Detailed File & Symbol Breakdown

### Root
- `.gitignore`: Excludes `node_modules/`, `dist/`, `.env`, `.env.local`, `.env.*.local`, and `.DS_Store` from Git.
- `PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md`: Project documentation derived from the implemented codebase.

### Backend (`server/src/`)
- `server/src/index.ts`:
  - Loads `dotenv/config`, initializes `express()`, enables `cors()`, and enforces `express.json({ limit: '100kb' })`.
  - Mounts `mediaRouter` at `/api/v2/media` and `postsRouter` at `/api/v2/posts`.
  - Registers `globalErrorHandler` at the end of the middleware chain to catch rejected promises from Express 5.
  - `bootstrap()` calls `await connectDatabase()` and listens on `PORT` (default `8000`).
- `server/src/config/db.ts`:
  - Exports `connectDatabase()`: verifies `process.env.MONGODB_URI` and calls `await mongoose.connect(mongoUri)` using clean Mongoose 8 syntax (no callbacks, no `useNewUrlParser`, no `useUnifiedTopology`).
- `server/src/config/storage.ts`:
  - Exports `MAX_MEDIA_FILE_SIZE` (`5 * 1024 * 1024` = 5MB), `PRESIGNED_URL_EXPIRES_IN` (`300`), `ALLOWED_IMAGE_MIMES` (`['image/jpeg', 'image/png', 'image/webp']`), `AllowedImageMime`, and `PresignedUploadResult`.
  - Instantiates `s3Client` from `STORAGE_REGION`, `STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY_ID`, and `STORAGE_SECRET_ACCESS_KEY`.
  - Exports `createPresignedUploadUrl(authorUid, contentType, byteSize)`: builds `objectKey` (`uploads/${authorUid}/${Date.now()}-${randomUUID()}.${ext}`), binds `Bucket`, `Key`, `ContentType`, and `ContentLength` into `PutObjectCommand`, and returns `{ uploadUrl, mediaUrl, objectKey, expiresIn }` with `expiresIn: 300`.
- `server/src/models/Post.ts`:
  - Defines `postSchema` with `authorUid` (`String`, required), `caption` (`String`, required, `maxlength: 2000`), `mediaUrl` (`String`, optional), and `timestamps: true`.
  - Declares two indexes: compound index `{ authorUid: 1, createdAt: -1 }` and single-field index `{ createdAt: -1 }` to optimize `.sort({ createdAt: -1 })` feed queries.
  - Exports `PostDocument` (`InferSchemaType<typeof postSchema>`) and `PostModel`.
- `server/src/middleware/auth.ts`:
  - Initializes Firebase Admin SDK (`initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID })` when `getApps().length === 0`).
  - Exports `AuthenticatedRequest` (extending `Request` with `user?: { uid: string; email?: string }`).
  - Exports `requireFirebaseAuth`: extracts `Bearer <idToken>`, verifies via `getAuth().verifyIdToken(idToken)`, attaches `req.user`, and calls `next()`.
- `server/src/middleware/avatarUpload.ts`:
  - Exports `avatarMemoryUpload`: configures `multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_MEDIA_FILE_SIZE, files: 1 } })`.
  - Exports `detectImageMagicBytes(buffer)`: validates actual binary file headers for JPEG (`FF D8 FF`), PNG (`89 50 4E 47 0D 0A 1A 0A`), and WebP (`RIFF` ... `WEBP`).
  - Exports `validateAvatarMagicBytes`: responds with HTTP `400` if the file is missing or its magic bytes do not match an allowed image format.
- `server/src/middleware/errorHandler.ts`:
  - Exports `globalErrorHandler`: handles `multer.MulterError` (HTTP `400` with `code`) and other thrown/rejected errors (`statusCode` or `500`).
- `server/src/routes/media.routes.ts`:
  - `POST /api/v2/media/sign`: protected by `requireFirebaseAuth`, validates body with `signRequestSchema` (Zod), and calls `createPresignedUploadUrl()`.
  - `POST /api/v2/media/avatar`: protected by `requireFirebaseAuth`, runs `avatarMemoryUpload.single('avatar')` → `validateAvatarMagicBytes`, and returns `{ message, size, authorUid }`.
- `server/src/routes/posts.routes.ts`:
  - `GET /api/v2/posts`: queries `PostModel.find().sort({ createdAt: -1 }).limit(50).lean()`.
  - `POST /api/v2/posts`: protected by `requireFirebaseAuth`, validates body with `createPostSchema` (`caption`, optional `mediaUrl` URL), and persists metadata via `PostModel.create()`.

### Frontend (`client/src/`)
- `client/src/main.tsx`: Mounts `<App />` inside `<StrictMode>` using React 19 `createRoot`.
- `client/src/config/firebase.ts`: Initializes Firebase via `import.meta.env.VITE_FIREBASE_*` and exports `auth = getAuth(firebaseApp)`.
- `client/src/types/post.ts`: Defines `postSchema` (Zod) and `Post` type.
- `client/src/components/DirectMediaUpload.tsx`: Component `DirectMediaUpload` validates MIME (`image/jpeg`, `image/png`, `image/webp`) and file size (`<= 5MB`), fetches the Firebase `idToken`, executes the 3-step Direct-Upload flow (`POST /api/v2/media/sign` → `PUT signed.uploadUrl` → `POST /api/v2/posts`), and parses the created post with `postSchema.safeParse()`.
- `client/src/App.tsx`: Fetches `GET /api/v2/posts` with `AbortController` cleanup in `useEffect`, validates the array via `postsListSchema`, and renders `DirectMediaUpload` alongside the posts list.
- `client/src/App.css`: Defines `.container`, `.card`, `.upload-form`, `.field`, `.status`, `.error`, `.meta`, and `.media` styles.

---

## 5. Architecture & API Flow (3-Step Presigned Direct-Upload)

| Step / Endpoint | Method & Auth | Payload / Responsibility | Result |
| :--- | :--- | :--- | :--- |
| **1. Pre-Signed Request** (`/api/v2/media/sign`) | `POST` + Firebase Bearer Token | `{ contentType, byteSize }` | `{ uploadUrl, mediaUrl, objectKey, expiresIn: 300 }` |
| **2. Direct Binary Transport** (`signed.uploadUrl`) | `PUT` directly to R2/S3 | Binary `File` + matching `Content-Type` | Stores object directly without buffering through Express RAM/disk |
| **3. Lightweight Metadata Persistence** (`/api/v2/posts`) | `POST` + Firebase Bearer Token | `{ caption, mediaUrl }` (lightweight JSON) | HTTP `201` + `Post` document saved in MongoDB |
| **Feed Read** (`/api/v2/posts`) | `GET` (Public) | None | Up to 50 posts sorted by `.sort({ createdAt: -1 })` |
| **Avatar Memory Guard** (`/api/v2/media/avatar`) | `POST` + Firebase Bearer Token | `multipart/form-data` field `avatar` (`<= 5MB`) | Verified by Multer 2.5.0 + binary magic bytes |

---

## 6. Environment Variables & Commands

### Server (`server/.env`)
- `PORT` (default `8000`)
- `MONGODB_URI`
- `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY_ID`, `STORAGE_SECRET_ACCESS_KEY`, `STORAGE_PUBLIC_CDN_URL` *(backend-only)*
- `FIREBASE_PROJECT_ID`

### Client (`client/.env.local`)
- `VITE_API_BASE_URL` (default `http://localhost:8000`)
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`

### Build & Verification Commands
```bash
# Backend
cd server && npm run build && npm list multer

# Frontend
cd client && npx tsc --noEmit && npm run build

# Dev servers
cd server && npm run dev
cd client && npm run dev
```
