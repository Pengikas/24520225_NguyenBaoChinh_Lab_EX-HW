# project-rules.md

Mandatory engineering standards for developers and AI coding agents modifying, extending, or reviewing **`exercise-0`** (`24520225_NguyenBaoChinh_Lab06_EX0`).

---

## 1. Stack, Runtime & SDK Rules

1. **React 19 Entry Point**:
   - Always use `createRoot` from `react-dom/client` and wrap `<App />` in `<StrictMode>` inside `src/main.tsx`.
   - Explicitly guard that `rootElement` is non-null before calling `createRoot`.
   - **Never** use `ReactDOM.render` (removed in React 19).
2. **Firebase Modular SDK**:
   - Use only tree-shakeable Modular SDK v9+/v10+ imports (`initializeApp` from `firebase/app`; `getAuth`, `onAuthStateChanged`, `createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `signOut`, `updateProfile` from `firebase/auth`).
   - **Never** use Firebase v8 namespaced or compat APIs (`firebase.initializeApp()`, `firebase.auth()`).
3. **Vite Environment Variables**:
   - Always read environment variables via `import.meta.env.VITE_*`.
   - **Never** use `process.env.*` or `REACT_APP_*` prefixes inside `src/`.
4. **Native Browser APIs First**:
   - Prefer native browser primitives: `fetch`, `FormData`, `AbortController`, and `<dialog>`.
   - **Never** install or bundle Node-only packages (such as `form-data`) into client code.

---

## 2. TypeScript & Linting Rules

1. **Strict TypeScript (`tsconfig.app.json`)**:
   - All changes must satisfy every strict compiler flag: `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `erasableSyntaxOnly: true`, and `noFallthroughCasesInSwitch: true`.
2. **Type-Only Imports**:
   - Use `import type` or inline `type` modifiers for types/interfaces (`FirebaseOptions`, `AuthUser`, `Post`, `FormEvent`, `ChangeEvent`, `AuthModalMode`) to comply with `verbatimModuleSyntax`.
3. **No `any` — Boundary Type Safety**:
   - **Never** use `any` or `@ts-ignore`.
   - Treat external data (`response.json()`, Pusher payloads, `import.meta.env`) as `unknown` and parse through Zod `safeParse` before entering component state.
4. **Oxlint Compliance (`.oxlintrc.json`)**:
   - Adhere to `react`, `typescript`, and `oxc` rulesets.
   - Maintain zero violations of `react/rules-of-hooks` (`error`) and keep module exports clean per `react/only-export-components` (`warn`).

---

## 3. Validation & Domain Schema Rules

1. **Centralized Zod v4 Schemas**:
   - Keep authentication schemas in `src/schemas/` and domain entity schemas in `src/types/` (or `src/schemas/`).
   - Derive TypeScript types via `z.infer<typeof ...>` as the single source of truth.
2. **Validate at Every Data Boundary**:
   - **Environment**: `firebaseEnvSchema` in `src/config/firebase.ts`.
   - **Auth Forms**: `signInSchema` and `signUpSchema` prior to calling Firebase Auth.
   - **REST & WebSocket Payloads**: `postsArraySchema` (`GET /posts`) and `postSchema` (`POST /posts` and Pusher `'inserted'` events).

---

## 4. React Effects, State & Real-Time Rules

1. **Prevent Keystroke Auth Storms (`useAuth`)**:
   - Register `onAuthStateChanged(auth, ...)` **once** in `useEffect(..., [])` and return `() => unsubscribe()` for cleanup.
   - **Never** add `user` or input states (`username`, `email`, `password`) to the dependency array of the `onAuthStateChanged` effect.
   - Keep auth form input state isolated inside `AuthModal.tsx`, not in `useAuth.ts`.
2. **Abort In-Flight Fetches on Unmount (`AbortController`)**:
   - Pass `signal: controller.signal` to every `fetch` inside `useEffect` and call `controller.abort()` during cleanup.
   - Ignore `DOMException` errors where `name === 'AbortError'` in `catch` blocks.
3. **Pusher Guard & Clean Resource Teardown**:
   - Guard with `if (!PUSHER_KEY) return;` before constructing `new Pusher(...)`.
   - In the effect cleanup, always invoke `channel.unbind_all()` and `pusher.disconnect()` to prevent WebSocket leaks and duplicate listeners under React `<StrictMode>`.
4. **Delta-State Sync & Deduplication**:
   - Merge newly created or Pusher-delivered posts through `mergeDeltaPost` with `_id` deduplication (`prevPosts.some((p) => p._id === incomingPost._id)`).
   - **Never** trigger a full `GET /posts` re-fetch on every Pusher `'inserted'` event.
5. **Stable React Reconciliation Keys**:
   - Always render feed lists with `key={post._id}`.
   - **Never** use `key={index}`, which corrupts local component state (such as `liked` in `PostCard`) when new posts are prepended.

---

## 5. HTTP & File Upload Rules

1. **Multipart Uploads with Native `FormData`**:
   - Construct `const imgFormData = new FormData(); imgFormData.append('file', imageFile, imageFile.name);`.
   - **Never** manually set `'Content-Type': 'multipart/form-data'` in `fetch` headers — let the browser generate the header with the required multipart `boundary`.
2. **HTTP Error Handling & Submit State**:
   - Always check `if (!response.ok)` and throw an `Error` with the HTTP status before parsing JSON.
   - Always reset `submitting` to `false` inside a `finally` block so buttons cannot get stuck disabled.

---

## 6. Accessibility (a11y) & Semantic HTML Rules

1. **Native `<dialog>` Modals**:
   - Implement modals using native `<dialog>` with `dialog.showModal()` / `dialog.close()`, `aria-labelledby`, and `onCancel` (preventDefault + `onClose()`) for `Escape` key support.
2. **Accessible Forms**:
   - Bind every `<input>` to a `<label htmlFor={id}>` generated via `useId()`.
   - Provide appropriate `autoComplete` attributes (`username`, `email`, `current-password`, `new-password`).
   - Render form/API validation errors inside elements with `role="alert"`.
3. **Semantic Elements & Interactive Controls**:
   - Use semantic landmarks and elements: `<header>`, `<nav aria-label="...">`, `<main>`, `<section aria-label="...">`, `<article>`, and `<time dateTime={...}>`.
   - **Never** use clickable `<div>` or `<span>` elements (`<div onClick={...}>`); always use `<button type="button">` (or `type="submit"` in forms) with `aria-pressed` on toggle controls such as `Like`.
   - Provide descriptive `alt` text and `loading="lazy"` on feed `<img>` elements.

---

## 7. Security, Git & Verification Rules

1. **Secrets Hygiene**:
   - **Never** commit `.env`, `.env.local`, or hardcoded Firebase/Pusher credentials.
   - Keep `.env.example` synchronized whenever new `VITE_*` variables are introduced.
2. **Commit Convention**:
   - Follow Conventional Commits scoped by exercise stage (e.g., `chore:`, `feat(ex0.1):`, `feat(ex0.2):`, `fix:`, `docs:`).
3. **Mandatory Verification Gate**:
   - Before concluding any task or creating a commit, run:
     ```bash
     npm run lint && npm run build
     ```
   - Both `oxlint` and `tsc -b && vite build` must pass with **0 errors and 0 warnings**.
