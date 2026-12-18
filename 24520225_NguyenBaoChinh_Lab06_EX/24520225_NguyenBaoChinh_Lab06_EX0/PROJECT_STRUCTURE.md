# PROJECT_STRUCTURE.md

Architectural and structural reference for **`exercise-0`** (Lab 06 — Exercise 0: Social Feed Frontend).

---

## 1. Project Overview

**`exercise-0`** is a Social Feed frontend application built with React 19 + TypeScript (strict mode) on Vite, featuring:
- **User Authentication**: Firebase Authentication (Modular SDK) with Zod-validated Sign In / Sign Up forms.
- **Post Creation & Image Upload**: Multipart file upload using Native Browser `FormData` against the backend REST API (`/upload/image` and `/posts`).
- **Real-Time Synchronization**: Real-time Delta-State Sync via Pusher (`channel: 'posts'`, `event: 'inserted'`) with `post._id` deduplication and proper resource teardown on unmount.

### Tech Stack (from `package.json`)

| Category | Package / Tool | Version (`package.json`) | Purpose |
| :--- | :--- | :--- | :--- |
| UI Framework | `react`, `react-dom` | `^19.3.1` | UI rendering with `createRoot` & `StrictMode` |
| Build Tool | `vite`, `@vitejs/plugin-react` | `^8.4.3`, `^6.3.1` | Dev server, HMR, and production bundling |
| Language | `typescript` | `~7.0.2` | Strict static type checking (`strict: true`) |
| Linter | `oxlint` | `^1.97.0` | Fast linting for React, TypeScript, and Oxc rules |
| Auth SDK | `firebase` | `^13.5.1` | Firebase Modular Auth (`initializeApp`, `getAuth`, `onAuthStateChanged`) |
| Real-time | `pusher-js` | `^8.6.0` | Real-time WebSocket subscription for newly inserted posts |
| Validation | `zod` | `^4.6.7` | Environment, auth payload, and post payload validation |
| Type Definitions | `@types/node`, `@types/react`, `@types/react-dom` | `^26.6.12`, `^19.3.4`, `^19.3.0` | Type declarations for Vite config and React 19 |

---

## 2. Directory Tree

```text
24520225_NguyenBaoChinh_Lab06_EX0/
├── .env.example                 # Template for VITE_* environment variables
├── .gitignore                   # Excludes node_modules, dist, .env, .env.local, *.local
├── .oxlintrc.json               # Oxlint configuration (react, typescript, oxc)
├── index.html                   # HTML shell with <div id="root"> and /src/main.tsx
├── package.json                 # Dependencies and npm scripts
├── package-lock.json            # Dependency lockfile
├── README.md                    # Default Vite + Oxlint template README
├── tsconfig.json                # Project references for tsconfig.app.json and tsconfig.node.json
├── tsconfig.app.json            # Strict TypeScript config for browser source (src/)
├── tsconfig.node.json           # TypeScript config for Node tooling (vite.config.ts)
├── vite.config.ts               # Vite configuration with @vitejs/plugin-react
├── PROJECT_STRUCTURE.md         # Architecture & directory structure documentation
├── project-rules.md             # Mandatory engineering rules for humans and AI agents
├── AI_FAILURE_AUDIT.md          # Audit log of AI/legacy failure patterns and residual risks
├── TASK_DECOMPOSITION.md        # Phased task breakdown, dependency graph, and tracking matrix
├── public/
│   ├── favicon.svg              # Application favicon
│   └── icons.svg                # Static SVG icon sheet
└── src/
    ├── main.tsx                 # React 19 entry point (createRoot + StrictMode)
    ├── App.tsx                  # Root component orchestrating Auth, Composer, Feed & AuthModal
    ├── App.css                  # Primary application stylesheet
    ├── assets/
    │   ├── hero.png             # Default template image asset
    │   ├── react.svg            # React logo asset
    │   └── vite.svg             # Vite logo asset
    ├── config/
    │   └── firebase.ts          # Modular Firebase initialization (firebaseApp, auth) + Zod env check
    ├── schemas/
    │   └── auth.schema.ts       # Zod schemas (signInSchema, signUpSchema) & AuthUser interface
    ├── types/
    │   └── post.ts              # Zod schema (postSchema) & Post type
    ├── hooks/
    │   ├── useAuth.ts           # Custom hook managing Firebase auth session state
    │   └── usePostsFeed.ts      # Custom hook for feed fetch, Pusher sync & mergeDeltaPost
    └── components/
        ├── AuthModal.tsx        # Accessible native <dialog> modal for Sign In / Sign Up
        ├── PostComposer.tsx     # Post creation & multipart image upload via Native FormData
        └── PostCard.tsx         # Semantic post card with accessible action buttons
```

> **Note:** Generated or sensitive directories/files such as `node_modules/`, `dist/`, and `.env.local` are excluded from version control via `.gitignore`.

---

## 3. Module Breakdown

### Entry & Layout
- **`index.html`**: Defines `<div id="root"></div>` and loads `<script type="module" src="/src/main.tsx"></script>`.
- **`src/main.tsx`**: Guards against a missing `#root` element (throwing an explicit `Error`), mounts `<App />` inside `<StrictMode>` via React 19 `createRoot`, and imports `src/App.css`.
- **`src/App.tsx`**: Central UI orchestrator:
  - Consumes `useAuth()` for `user`, `loading` (`authLoading`), `signIn`, `signUp`, and `logOut`.
  - Consumes `usePostsFeed()` for `posts`, `loading` (`feedLoading`), `error` (`feedError`), and `mergeDeltaPost`.
  - Manages modal state (`isModalOpen`, `modalMode`: `'signin' | 'signup'`).
  - Renders `<PostComposer>` when authenticated (passing `username={user.displayName ?? user.email ?? 'Anonymous'}` and `onPostCreated={mergeDeltaPost}`), or a sign-in prompt when unauthenticated.
  - Renders the feed list using `<PostCard key={post._id} post={post} />`.
- **`src/App.css`**: Clean layout styling for `.app`, `.app__header`, `.app__nav`, `.form-field`, `.form-error`, `.auth-dialog` (`::backdrop`), `.post-composer`, `.post`, and `.post__options` / `.post__option`.

### Configuration
- **`src/config/firebase.ts`**:
  - Defines `firebaseEnvSchema` (`z.object`) covering the 6 `VITE_FIREBASE_*` keys from `import.meta.env`.
  - Builds `firebaseConfig: FirebaseOptions` via `firebaseEnvSchema.safeParse(import.meta.env)` with empty-string fallbacks so missing env variables do not crash at module import time.
  - Exports `firebaseApp = initializeApp(firebaseConfig)` and `auth = getAuth(firebaseApp)`.
- **`tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json`**: Separates browser and Node compiler configs. `tsconfig.app.json` enforces `strict`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, and `noFallthroughCasesInSwitch`.
- **`.oxlintrc.json`**: Enables `react`, `typescript`, and `oxc` plugins with `react/rules-of-hooks: "error"` and `react/only-export-components: ["warn", { "allowConstantExport": true }]`.
- **`vite.config.ts`**: Configures Vite with `@vitejs/plugin-react`.

### Schemas & Types
- **`src/schemas/auth.schema.ts`**:
  - `signInSchema`: Validates trimmed `email` and `password` (minimum 6 characters).
  - `signUpSchema`: Extends `signInSchema` with trimmed `username` (3–30 characters).
  - Exports inferred types `SignInPayload`, `SignUpPayload`, and the `AuthUser` interface (`uid`, `email`, `displayName`).
- **`src/types/post.ts`**:
  - `postSchema`: Validates `_id` (`string().min(1)`), `user` (`string().min(1)`), `caption` (`string()`), optional `imageUrl`, and optional `timestamp`.
  - Exports `type Post = z.infer<typeof postSchema>`.

### Custom Hooks
- **`src/hooks/useAuth.ts`**:
  - Subscribes to `onAuthStateChanged(auth, ...)` exactly once inside `useEffect(..., [])` and returns `unsubscribe()` on cleanup.
  - Exposes `signUp` (calls `createUserWithEmailAndPassword` + `updateProfile` for `displayName` and updates `user` state), `signIn` (`signInWithEmailAndPassword`), and `logOut` (`signOut`).
- **`src/hooks/usePostsFeed.ts`**:
  - `mergeDeltaPost`: Memoized with `useCallback`, accepts `incomingPost: Post`, deduplicates by `prevPosts.some((p) => p._id === incomingPost._id)`, and prepends new posts.
  - Initial Fetch Effect: Calls `GET ${API_BASE_URL}/posts` with `AbortController`, ignores `AbortError` on cleanup, and validates the JSON array via `postsArraySchema.safeParse(rawData)`.
  - Real-Time Sync Effect: Returns early if `PUSHER_KEY` is empty; otherwise instantiates `new Pusher(PUSHER_KEY, { cluster: PUSHER_CLUSTER })`, subscribes to `'posts'`, binds `'inserted'`, validates payloads with `postSchema.safeParse(payload)`, and cleans up via `channel.unbind_all()` and `pusher.disconnect()`.

### UI Components
- **`src/components/AuthModal.tsx`**:
  - Exports `AuthModalMode = 'signin' | 'signup'` and `AuthModal`.
  - Uses native `<dialog ref={dialogRef}>` synchronized with `isOpen` via `dialog.showModal()` / `dialog.close()` and handles `onCancel` for `Escape` key dismissal.
  - Associates labels and inputs with `useId()` (`usernameId`, `emailId`, `passwordId`), validates submissions via `signUpSchema.safeParse` / `signInSchema.safeParse`, and renders errors inside `<p role="alert">`.
- **`src/components/PostComposer.tsx`**:
  - Provides `caption` and file input (`accept="image/*"`).
  - When `imageFile` is selected, builds a native `new FormData()`, appends `'file'`, and sends `POST ${API_BASE_URL}/upload/image` without setting a manual `Content-Type` header.
  - Resolves `uploadedImageUrl` from `uploadResult.imageUrl` or falls back to `${API_BASE_URL}/retrieve/images/single?name=${encodeURIComponent(uploadResult.filename)}`.
  - Constructs `postData`, sends JSON `POST ${API_BASE_URL}/posts`, validates the response with `postSchema.safeParse`, and invokes `onPostCreated(parsedPost.data)`.
- **`src/components/PostCard.tsx`**:
  - Renders each post inside `<article className="post">` with `<header>`, `<time dateTime={post.timestamp}>`, `<p className="post__caption">`, and `<img loading="lazy" alt={...}>`.
  - Renders three semantic `<button type="button" className="post__option">` controls (`Like` with `aria-pressed={liked}`, `Comment`, `Share`).

---

## 4. Architecture & Data Flow

```mermaid
flowchart LR
  User["User"] -->|"Sign In / Sign Up"| AuthModal["AuthModal (&lt;dialog&gt;)"]
  AuthModal -->|"Zod safeParse"| UseAuth["useAuth Hook"]
  UseAuth -->|"Modular SDK"| Firebase["Firebase Auth"]
  Firebase -->|"onAuthStateChanged"| UseAuth

  User -->|"Caption + Image File"| Composer["PostComposer"]
  Composer -->|"FormData POST /upload/image"| Backend["Backend API (VITE_API_BASE_URL)"]
  Composer -->|"JSON POST /posts"| Backend
  Composer -->|"onPostCreated"| Merge["mergeDeltaPost (_id dedup)"]

  FeedHook["usePostsFeed Hook"] -->|"GET /posts (AbortController)"| Backend
  Backend -->|"Pusher 'posts':'inserted'"| Pusher["pusher-js Client"]
  Pusher -->|"postSchema.safeParse"| Merge
  Merge -->|"posts[]"| App["App.tsx -> PostCard (key=post._id)"]
```

---

## 5. Environment Variables & Scripts

### Environment Variables (from `.env.example`)

| Variable | Description | Code Fallback |
| :--- | :--- | :--- |
| `VITE_FIREBASE_API_KEY` | Firebase project API key | `''` (when missing) |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain | `''` (when missing) |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | `''` (when missing) |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage bucket | `''` (when missing) |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Messaging Sender ID | `''` (when missing) |
| `VITE_FIREBASE_APP_ID` | Firebase App ID | `''` (when missing) |
| `VITE_API_BASE_URL` | Backend REST API base URL | `http://localhost:8000` |
| `VITE_PUSHER_KEY` | Pusher Channels public key | `''` (skips subscription if empty) |
| `VITE_PUSHER_CLUSTER` | Pusher Channels cluster | `ap1` |

### NPM Scripts (`package.json`)
- `npm run dev`: Start the Vite development server (`vite`).
- `npm run build`: Run TypeScript project reference build and Vite production bundle (`tsc -b && vite build`).
- `npm run lint`: Run Oxlint across the repository (`oxlint`).
- `npm run preview`: Preview the built production bundle locally (`vite preview`).
