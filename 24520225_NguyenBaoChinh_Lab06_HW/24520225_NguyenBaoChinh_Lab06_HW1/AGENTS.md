# AGENTS.md — Linux Foundation AAIF Repository Governance (`Lab06_HW1`)

## 1. Mission & Approved Technology Stack
This monorepo implements **Homework 1: `#JusticeForHimassTanVuu` Media Social Platform**.
- **Frontend (`client/`)**: React 19 (`createRoot`), Vite, TypeScript `strict: true`, Zod runtime validation, Firebase v10+ Modular Auth, `pusher-js`, native browser `FormData` + `XMLHttpRequest` progress upload.
- **Backend (`server/`)**: Express 5 native async error handling, Mongoose 8 (`timestamps: true`, indexed on `{ createdAt: -1 }`), Firebase Admin Bearer Token guard (`HTTP 401`), Cloudflare R2 / AWS S3 / Cloudinary / local HMAC signed direct upload (`POST /api/v2/media/sign`), Pusher real-time delta-sync.
- **Shared Contracts (`shared/`)**: Strict TypeScript + Zod DTO schemas (`@justice/shared`).

## 2. Mandatory Verification Pipeline
Before creating or merging any commit, run:
1. `npm run typecheck` (`tsc --noEmit` across `shared`, `server`, `client` with `0` errors)
2. `npm run audit:legacy` (`0` GridFS libraries, `0` `*.herokuapp.com` endpoints)
3. `npm run build` (clean production build across all 3 workspaces)
4. Verify unauthenticated mutations (`POST /api/v2/media/sign`, `POST /api/v2/posts`) return `HTTP 401 Unauthorized` and browser console has `0` errors.

## 3. Strictly Forbidden Patterns
- **DO NOT** install or import `gridfs-stream`, `multer-gridfs-storage`, or `GridFSBucket`.
- **DO NOT** reference dead `*.herokuapp.com` endpoints.
- **DO NOT** call deprecated `ReactDOM.render` or import Node.js `form-data` in client code.
- **DO NOT** commit `.env`, Firebase service account keys, or plaintext cloud API secrets.
- **DO NOT** use array index keys or clickable `<div onClick>` controls in React components; enforce WCAG 2.2 AA semantic `<button>`, `aria-pressed`, stable `key={post._id}`, and descriptive `alt` text.
