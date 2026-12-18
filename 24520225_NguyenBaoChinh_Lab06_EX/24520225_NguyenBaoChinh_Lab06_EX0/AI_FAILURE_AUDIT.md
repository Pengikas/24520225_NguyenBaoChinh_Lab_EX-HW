# AI_FAILURE_AUDIT.md

Audit report documenting common AI-generated and legacy anti-patterns identified and resolved in Lab 06 — Exercise 0 (`exercise-0`), alongside residual risks discovered in the current codebase.

---

## 1. Audit Executive Summary

- **Audit Scope:** All frontend source files under `src/`, Vite/TypeScript/Oxlint configs, and the 5-commit history (`971c7e9` through `57a2ff8`) of `24520225_NguyenBaoChinh_Lab06_EX0`.
- **Resolved AI / Legacy Failures:** **8 items** (`AF-01` through `AF-08`) — 3 **Critical**, 3 **High**, and 2 **Medium**.
- **Residual Risks Identified:** **5 items** (`RR-01` through `RR-05`) tracked with exact file and line references for follow-up hardening.
- **Current Verification Status:** `npm run lint` (`oxlint`: 0 warnings, 0 errors across 11 files) and `npm run build` (`tsc -b && vite build`) both **PASS**.

---

## 2. Summary Matrix of Audited & Resolved Failures

| ID | Failure Category | Severity | Affected Files | Fixing Commit | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `AF-01` | Legacy React entry & unguarded `#root` | High | `src/main.tsx` | `4b87e7d` | Resolved |
| `AF-02` | Deprecated Firebase v8 SDK & `REACT_APP_*` env leaks | High | `src/config/firebase.ts`, `.env.example`, `.gitignore` | `971c7e9`, `4b87e7d` | Resolved |
| `AF-03` | Keystroke Auth Storm in `useEffect` | Critical | `src/hooks/useAuth.ts`, `src/components/AuthModal.tsx` | `862da2f` | Resolved |
| `AF-04` | Inaccessible `<div>` modal & unvalidated auth form | High | `src/components/AuthModal.tsx`, `src/schemas/auth.schema.ts` | `4b87e7d`, `862da2f` | Resolved |
| `AF-05` | Broken multipart upload header / `form-data` & `postDat` typo | Critical | `src/components/PostComposer.tsx` | `fe77e4f` | Resolved |
| `AF-06` | Full feed re-fetch storm & Pusher WebSocket memory leak | Critical | `src/hooks/usePostsFeed.ts` | `57a2ff8` | Resolved |
| `AF-07` | Unstable `key={index}` & non-semantic `<div className="post__option">` | Medium | `src/App.tsx`, `src/components/PostCard.tsx` | `57a2ff8` | Resolved |
| `AF-08` | Loose typing (`any`) & unchecked external JSON/WebSocket payloads | Medium | `tsconfig.app.json`, `.oxlintrc.json`, `src/types/post.ts`, `src/schemas/auth.schema.ts` | `971c7e9`–`57a2ff8` | Resolved |

---

## 3. Detailed Failure Analysis (`AF-01` through `AF-08`)

### `AF-01` — Legacy React Entry & Unguarded `#root`
- **Observed AI / Legacy Anti-Pattern:** Generating `ReactDOM.render(<App />, document.getElementById('root'))` (removed in React 19) or `createRoot(document.getElementById('root')!)` using a non-null assertion without runtime validation.
- **Root Cause:** Older training priors targeting React 16/17 APIs rather than `react-dom@^19.3.1`.
- **Implemented Fix (`src/main.tsx`, commit `4b87e7d`):**
  - Switched to `createRoot` from `'react-dom/client'` wrapped in `<StrictMode>`.
  - Added an explicit runtime guard: `if (!rootElement) { throw new Error('Root container #root not found in index.html'); }`.
- **Verification:** Compiles cleanly under `tsc -b` (`strict: true`) and runs cleanly in `StrictMode`.

### `AF-02` — Deprecated Firebase v8 SDK & Wrong Vite Env Conventions
- **Observed AI / Legacy Anti-Pattern:** Calling `firebase.initializeApp(...)` / `firebase.auth()`, hardcoding credentials, or referencing `process.env.REACT_APP_*` inside a Vite project.
- **Root Cause:** Conflating legacy Firebase v8 / Create React App patterns with Vite and `firebase@^13.5.1`.
- **Implemented Fix (`src/config/firebase.ts`, `.env.example`, `.gitignore`, commits `971c7e9`, `4b87e7d`):**
  - Migrated to Modular SDK imports: `initializeApp` (`firebase/app`) and `getAuth` (`firebase/auth`).
  - Adopted `import.meta.env.VITE_*`, documented keys in `.env.example`, and ignored `.env.local` in `.gitignore`.
  - Added `firebaseEnvSchema` (`zod`) to validate all 6 `VITE_FIREBASE_*` keys.
- **Verification:** Verified no `REACT_APP_` or `firebase.auth()` references exist in `src/`; `npm run build` succeeds.

### `AF-03` — Keystroke Auth Storm (Re-subscribing `onAuthStateChanged` on Every Keystroke)
- **Observed AI / Legacy Anti-Pattern:** Placing `username` or `user` in the dependency array of the `useEffect` that registers `onAuthStateChanged(auth, ...)` (e.g., `[user, username]`).
- **Root Cause:** Every keystroke updates state, triggering effect teardown and re-subscribing the Firebase listener repeatedly, degrading performance and leaking subscriptions.
- **Implemented Fix (`src/hooks/useAuth.ts`, `src/components/AuthModal.tsx`, commit `862da2f`):**
  - Isolated form input states (`username`, `email`, `password`) inside `AuthModal.tsx`.
  - Kept `useEffect(..., [])` with an empty dependency array and `return () => { unsubscribe(); };` in `src/hooks/useAuth.ts` (lines 16–34).
- **Verification:** Inspected `src/hooks/useAuth.ts` to confirm single-mount subscription and proper cleanup.

### `AF-04` — Inaccessible `<div>` Modal & Unvalidated Auth Inputs
- **Observed AI / Legacy Anti-Pattern:** Emulating modals with nested `<div>` elements (lacking focus trapping, `Escape` handling, and `aria-labelledby`), unlinked inputs without `<label htmlFor>`, and unvalidated Firebase auth calls.
- **Root Cause:** Prioritizing quick visual markup over native HTML5 `<dialog>` semantics and client-side schema validation.
- **Implemented Fix (`src/components/AuthModal.tsx`, `src/schemas/auth.schema.ts`, commits `4b87e7d`, `862da2f`):**
  - Used native `<dialog ref={dialogRef}>` driven by `dialog.showModal()` / `dialog.close()`, `aria-labelledby="auth-dialog-title"`, and `onCancel` for `Escape` handling.
  - Bound `<label htmlFor>` via `useId()` (`usernameId`, `emailId`, `passwordId`), added `autoComplete` attributes, and rendered errors with `role="alert"`.
  - Enforced `signInSchema.safeParse` and `signUpSchema.safeParse` prior to calling `onSignIn` / `onSignUp`.
- **Verification:** Inspected `AuthModal.tsx` accessibility attributes; `npm run lint` passes with 0 errors.

### `AF-05` — Broken Multipart Upload & Runtime `ReferenceError: postDat`
- **Observed AI / Legacy Anti-Pattern:**
  1. Importing Node's `form-data` package or manually setting `'Content-Type': 'multipart/form-data'` on `fetch`, stripping the boundary parameter and breaking backend multipart parsing.
  2. Introducing a typo (`postDat` instead of `postData`), causing a runtime `ReferenceError` on post submission.
- **Root Cause:** Mixing Node.js vs. Browser upload APIs and omitting a type-check pass after code generation.
- **Implemented Fix (`src/components/PostComposer.tsx`, commit `fe77e4f`):**
  - Used Native Browser `new FormData()` with `imgFormData.append('file', imageFile, imageFile.name)` and omitted manual `Content-Type` headers on `POST ${API_BASE_URL}/upload/image`.
  - Fixed the variable name to `postData` (line 65) and validated the `POST ${API_BASE_URL}/posts` response with `postSchema.safeParse(rawCreated)`.
- **Verification:** `tsc -b` confirms no undeclared identifiers; `oxlint` passes with 0 warnings.

### `AF-06` — Real-Time Re-fetch Storm & Pusher WebSocket Memory Leak
- **Observed AI / Legacy Anti-Pattern:** Re-fetching the entire `GET /posts` endpoint on every Pusher `'inserted'` event, omitting `channel.unbind_all()` / `pusher.disconnect()` on unmount, and omitting `AbortController` on initial fetch.
- **Root Cause:** Missing delta-state architecture and missing effect teardown (exposed immediately by React 19 `<StrictMode>` double-invocation in dev).
- **Implemented Fix (`src/hooks/usePostsFeed.ts`, commit `57a2ff8`):**
  - Implemented `mergeDeltaPost` (lines 18–26) with `useCallback` to prepend posts while deduplicating by `_id`.
  - Added `AbortController` to the initial fetch and ignored `AbortError` during cleanup.
  - Guarded Pusher initialization with `if (!PUSHER_KEY) return;`, validated incoming payloads with `postSchema.safeParse(payload)`, and cleaned up with `channel.unbind_all()` + `pusher.disconnect()`.
- **Verification:** Verified cleanup handlers in `src/hooks/usePostsFeed.ts` (lines 60–62 and 82–85).

### `AF-07` — Unstable `key={index}` & Clickable `<div>` Actions
- **Observed AI / Legacy Anti-Pattern:** Mapping feed items with `key={index}` and rendering Like/Comment/Share controls as `<div className="post__option">`.
- **Root Cause:** Prepending delta posts shifts array indices, causing `key={index}` to misassign local `liked` state across posts; `<div>` elements are unreachable via keyboard navigation and screen readers.
- **Implemented Fix (`src/App.tsx`, `src/components/PostCard.tsx`, commit `57a2ff8`):**
  - Updated `src/App.tsx` (lines 68–70) to use `key={post._id}`.
  - Updated `src/components/PostCard.tsx` to use `<article>`, `<time dateTime={post.timestamp}>`, `<img loading="lazy">`, and semantic `<button type="button" className="post__option">` elements (with `aria-pressed={liked}` on Like).
- **Verification:** Inspected `App.tsx` and `PostCard.tsx`; `oxlint` passes with 0 warnings.

### `AF-08` — Loose Typing (`any`) & Unchecked External Payloads
- **Observed AI / Legacy Anti-Pattern:** Leaving TypeScript strict flags disabled, typing API payloads as `any`, or unsafely casting `as Post[]` without runtime checks.
- **Root Cause:** Silencing compiler errors with type assertions instead of boundary validation.
- **Implemented Fix (`tsconfig.app.json`, `.oxlintrc.json`, `src/schemas/auth.schema.ts`, `src/types/post.ts`):**
  - Enabled `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, and `erasableSyntaxOnly` in `tsconfig.app.json`.
  - Typed external payloads (`rawData`, `rawCreated`, `payload`) as `unknown` and parsed via Zod `safeParse`.
- **Verification:** `npm run build` (`tsc -b && vite build`) passes cleanly.

---

## 4. Residual Risks & Follow-Up Recommendations

The following items were identified in the current codebase and do not break the build today, but should be addressed in subsequent iterations:

1. **`RR-01` (`src/config/firebase.ts`, lines 14–32) — Silent Fallback on Missing Firebase Env Vars:**
   - When `firebaseEnvSchema.safeParse(import.meta.env)` fails, `firebaseConfig` silently falls back to `''` without logging a warning in development, making misconfigured `.env.local` setups harder to diagnose.
2. **`RR-02` (`src/components/PostComposer.tsx`, lines 90–91 & 115–120) — File Input DOM Value Not Cleared After Submit:**
   - After posting, `setImageFile(null)` clears React state, but the uncontrolled `<input type="file">` retains the previous filename in the DOM and prevents re-selecting the same file consecutively without a `useRef` reset (`fileInputRef.current.value = ''`).
3. **`RR-03` (`src/components/AuthModal.tsx`, lines 32–47 & 95–103) — Stale Error/Form State Across Mode Switches & Backdrop Click:**
   - Switching between `'signin'` and `'signup'` does not automatically clear `errorMessage` or input fields via `useEffect` on `[isOpen, mode]`, and clicking the `<dialog>` backdrop does not dismiss the modal.
4. **`RR-04` (`src/hooks/usePostsFeed.ts`, lines 44–49) — Silent Empty Feed on Schema Mismatch:**
   - If `postsArraySchema.safeParse(rawData)` returns `success: false`, the hook calls `setPosts([])` without calling `setError(...)`, masking backend contract mismatches as an empty feed (`No posts yet.`).
5. **`RR-05` (`src/components/PostCard.tsx`, lines 9 & 44–50) — Ephemeral Like State & Placeholder Buttons:**
   - `liked` is stored only in local component state (not persisted to the backend), and `Comment` / `Share` buttons do not yet have `onClick` handlers.

---

## 5. Verification Evidence

Verified directly on the workspace:
- `npm run lint` (`oxlint`): **0 warnings, 0 errors** (11 files, 116 rules).
- `npm run build` (`tsc -b && vite build`): **Passed** (strict TypeScript compilation and Vite production bundle succeeded).
