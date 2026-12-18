# TASK_DECOMPOSITION.md

Phased task decomposition for **`exercise-0`** (Lab 06 — Exercise 0: Social Feed Frontend), aligned with the implemented architecture and repository commit history.

---

## 1. Objective & Decomposition Strategy

- **Objective:** Deliver a production-clean React 19 + TypeScript (strict) Social Feed client featuring Firebase Modular Authentication, Native `FormData` multipart image uploads, real-time Pusher Delta-State Sync, full accessibility compliance, and zero AI/legacy anti-patterns.
- **Strategy:** Decompose work into **6 incremental phases (Phase 0 through Phase 5)** organized as verifiable vertical slices, where each implementation phase maps to a focused Git commit verified by `oxlint` and `tsc -b && vite build`.

---

## 2. Phase Dependency Graph

```mermaid
flowchart TD
  P0["Phase 0: Project Init, Vite, TS Strict, Oxlint & Env\n(commit 971c7e9)"]
  P1["Phase 1 (EX0.1): React 19 createRoot, Firebase Modular SDK & Zod Auth Schemas\n(commit 4b87e7d)"]
  P2["Phase 2 (EX0.1): useAuth Hook (No Keystroke Storm) & Accessible AuthModal\n(commit 862da2f)"]
  P3["Phase 3 (EX0.2): Post Zod Schema & Native FormData PostComposer\n(commit fe77e4f)"]
  P4["Phase 4 (EX0.2): usePostsFeed Delta-State Pusher Sync, PostCard & App Integration\n(commit 57a2ff8)"]
  P5["Phase 5: Static Verification & AI Governance Documentation\n(PROJECT_STRUCTURE, project-rules, AI_FAILURE_AUDIT, TASK_DECOMPOSITION)"]

  P0 --> P1
  P0 --> P3
  P1 --> P2
  P2 --> P4
  P3 --> P4
  P4 --> P5
```

---

## 3. Detailed Phase & Task Breakdown

### Phase 0 — Project Initialization & Tooling (`971c7e9`)
- **`T0.1` Scaffold Vite + React 19 + TypeScript Strict:**
  - Configure `package.json` with `react@^19.3.1`, `react-dom@^19.3.1`, `firebase@^13.5.1`, `pusher-js@^8.6.0`, `zod@^4.6.7`, `vite@^8.4.3`, and `typescript@~7.0.2`.
  - Configure `tsconfig.json`, `tsconfig.app.json` (`strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `erasableSyntaxOnly`), `tsconfig.node.json`, `vite.config.ts`, and `index.html`.
- **`T0.2` Configure Linter:**
  - Create `.oxlintrc.json` enabling `react`, `typescript`, and `oxc` plugins with `react/rules-of-hooks` and `react/only-export-components`.
- **`T0.3` Configure Environment Template & Git Hygiene:**
  - Create `.env.example` with `VITE_FIREBASE_*`, `VITE_API_BASE_URL`, `VITE_PUSHER_KEY`, and `VITE_PUSHER_CLUSTER`.
  - Configure `.gitignore` to exclude `node_modules`, `dist`, `.env`, `.env.local`, and `*.local`.

### Phase 1 — EX0.1: React 19 Bootstrap, Firebase Modular SDK & Auth Schemas (`4b87e7d`)
- **`T1.1` Standardize React 19 Entry Point (`src/main.tsx`):**
  - Use `createRoot` + `<StrictMode>` with a runtime null check for `#root`.
- **`T1.2` Configure Firebase Modular SDK (`src/config/firebase.ts`):**
  - Parse `import.meta.env.VITE_FIREBASE_*` via `firebaseEnvSchema` (`zod`).
  - Export `firebaseApp = initializeApp(firebaseConfig)` and `auth = getAuth(firebaseApp)`.
- **`T1.3` Define Auth Schemas & Types (`src/schemas/auth.schema.ts`):**
  - Define `signInSchema`, `signUpSchema`, `SignInPayload`, `SignUpPayload`, and `AuthUser`.

### Phase 2 — EX0.1: Auth Hook & Accessible Auth Modal (`862da2f`)
- **`T2.1` Implement `useAuth` Hook (`src/hooks/useAuth.ts`):**
  - Register `onAuthStateChanged(auth, ...)` once in `useEffect(..., [])` with `unsubscribe()` cleanup (eliminating keystroke auth storms).
  - Implement `signUp` (including `updateProfile` for `displayName`), `signIn`, and `logOut`.
- **`T2.2` Implement Accessible `AuthModal` (`src/components/AuthModal.tsx`):**
  - Build on native `<dialog>` using `showModal()` / `close()`, `onCancel`, and `aria-labelledby`.
  - Bind `<label htmlFor>` via `useId()`, validate via `signInSchema` / `signUpSchema`, and render errors inside `role="alert"`.

### Phase 3 — EX0.2: Post Schema & Native FormData Composer (`fe77e4f`)
- **`T3.1` Define `postSchema` & `Post` Type (`src/types/post.ts`):**
  - Validate `_id`, `user`, `caption`, `imageUrl?`, and `timestamp?` with Zod.
- **`T3.2` Implement `PostComposer` (`src/components/PostComposer.tsx`):**
  - Upload images using Native Browser `FormData` to `POST /upload/image` without setting `Content-Type` manually.
  - Fix the `postDat` typo to `postData`, submit `POST /posts`, validate the response with `postSchema.safeParse`, and invoke `onPostCreated`.

### Phase 4 — EX0.2: Real-Time Delta-State Feed, Semantic PostCard & App Integration (`57a2ff8`)
- **`T4.1` Implement `usePostsFeed` Hook (`src/hooks/usePostsFeed.ts`):**
  - Fetch `GET /posts` once on mount with `AbortController` and `postsArraySchema.safeParse`.
  - Subscribe via `pusher-js` to `'posts':'inserted'`, validate payloads with `postSchema.safeParse`, and merge via `_id`-deduplicated `mergeDeltaPost`.
  - Clean up via `channel.unbind_all()` and `pusher.disconnect()`.
- **`T4.2` Implement Semantic `PostCard` (`src/components/PostCard.tsx`):**
  - Use `<article>`, `<header>`, `<time dateTime>`, `<img loading="lazy">`, and semantic `<button type="button">` actions (with `aria-pressed={liked}`).
- **`T4.3` Integrate Application Root (`src/App.tsx`):**
  - Wire `useAuth`, `usePostsFeed`, `PostComposer`, and `AuthModal`, rendering feed items with `key={post._id}`.
- **`T4.4` Complete Application Styles (`src/App.css`):**
  - Style `.app`, `.auth-dialog`, `.post-composer`, `.post`, and `.post__options`.

### Phase 5 — Static Verification & Governance Documentation
- **`T5.1` Static Verification Gate:** Run `npm run lint` (`oxlint`) and `npm run build` (`tsc -b && vite build`).
- **`T5.2` Author English Documentation Suite:** Create `PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, and `TASK_DECOMPOSITION.md`.

---

## 4. Task Tracking Matrix

| Task ID | Task Name | Primary Output Files | Acceptance Criteria | Commit | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `T0.1` | Init React 19 + Vite + TS strict | `package.json`, `tsconfig*.json`, `vite.config.ts`, `index.html` | `tsc -b` and `vite build` succeed | `971c7e9` | Done |
| `T0.2` | Configure Oxlint | `.oxlintrc.json` | `npm run lint` enforces React/TS rules | `971c7e9` | Done |
| `T0.3` | Setup Env template & Gitignore | `.env.example`, `.gitignore` | `.env.local` excluded from Git | `971c7e9` | Done |
| `T1.1` | React 19 `createRoot` bootstrap | `src/main.tsx` | `createRoot` + `StrictMode` + `#root` guard | `4b87e7d` | Done |
| `T1.2` | Firebase Modular SDK config | `src/config/firebase.ts` | Modular SDK only; Zod env schema | `4b87e7d` | Done |
| `T1.3` | Auth Zod Schemas | `src/schemas/auth.schema.ts` | `signInSchema`, `signUpSchema`, `AuthUser` exported | `4b87e7d` | Done |
| `T2.1` | `useAuth` hook (no keystroke storm) | `src/hooks/useAuth.ts` | `onAuthStateChanged` deps `[]`, `unsubscribe()` cleanup | `862da2f` | Done |
| `T2.2` | Accessible `<dialog>` AuthModal | `src/components/AuthModal.tsx` | Native `<dialog>`, `useId`, `role="alert"`, Zod check | `862da2f` | Done |
| `T3.1` | Post Zod Schema | `src/types/post.ts` | `postSchema` & `Post` type exported | `fe77e4f` | Done |
| `T3.2` | Native `FormData` PostComposer | `src/components/PostComposer.tsx` | No manual multipart `Content-Type`; `postData` fixed | `fe77e4f` | Done |
| `T4.1` | `usePostsFeed` Delta-State Pusher | `src/hooks/usePostsFeed.ts` | `AbortController`, `_id` dedup, `unbind_all` + `disconnect` | `57a2ff8` | Done |
| `T4.2` | Semantic `PostCard` | `src/components/PostCard.tsx` | `<article>`, `<button type="button">`, `aria-pressed` | `57a2ff8` | Done |
| `T4.3` | Root `App.tsx` integration | `src/App.tsx` | Feed rendered with `key={post._id}` | `57a2ff8` | Done |
| `T4.4` | Application stylesheet | `src/App.css` | Feed, dialog, and composer styles complete | `57a2ff8` | Done |
| `T5.1` | Lint & Build gate | — | `oxlint` 0 errors/warnings; `tsc -b && vite build` pass | — | Done |
| `T5.2` | Author 4 governance docs | `PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md` | 100% English, accurately reflecting codebase | — | Done |

---

## 5. Recommended Next Backlog Tasks (Mapped to `AI_FAILURE_AUDIT.md`)

Follow-up tasks to address the 5 residual risks (`RR-01` through `RR-05`):

1. **`T6.1` (addresses `RR-01`):** Log an explicit development warning in `src/config/firebase.ts` when `!parsedEnv.success` under `import.meta.env.DEV`, listing missing `VITE_FIREBASE_*` keys.
2. **`T6.2` (addresses `RR-02`):** Add `useRef<HTMLInputElement>(null)` in `src/components/PostComposer.tsx` to clear `fileInputRef.current.value = ''` after a successful post submission.
3. **`T6.3` (addresses `RR-03`):** Reset `errorMessage` and form fields in `AuthModal.tsx` when `mode` or `isOpen` changes, and support backdrop click-to-close on `<dialog>`.
4. **`T6.4` (addresses `RR-04`):** Surface an explicit error via `setError(...)` in `usePostsFeed.ts` when `postsArraySchema.safeParse(rawData)` fails instead of silently setting `posts` to `[]`.
5. **`T6.5` (addresses `RR-05` & Testing):** Add unit tests (Vitest) for `signInSchema`, `signUpSchema`, `postSchema`, and `mergeDeltaPost`, and connect `PostCard` Like / Comment / Share actions to backend endpoints.
