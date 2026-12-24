# AGENTS.md — Linux Foundation AAIF Repository Governance (`Lab06_HW4`)

## 1. Mission & Approved Technology Stack
This monorepo extends **Homework 1** to enforce the **Homework 4 Code Contract (Part 2, Slide 30): Signed Media Social Platform**.
- **Backend (`server/`)**: Express 5, Mongoose 8 (`timestamps: true`, `{ createdAt: -1 }`), `verifyFirebaseToken` (Zero-Trust HTTP `401` guard), `server/src/routes/cloudinarySign.ts` (`POST /sign-cloudinary` with `folder: 'evidence-feed'` and strict 1-hour ephemeral `ttl: 3600`), and `POST /api/v2/media/sign`.
- **Frontend (`client/`)**: React 19 (`createRoot`), TypeScript `strict: true`, Zod validation, `client/src/types/post.ts`, WCAG 2.2 AA `client/src/components/EvidencePostCard.tsx` (`<article className="evidence-card">`, `<time dateTime>`, `<img loading="lazy">`, `<button aria-pressed>`), and Pusher delta-sync.

## 2. Mandatory Verification Pipeline
1. `npm run typecheck` (`tsc --noEmit` across `shared`, `server`, `client` with `0` errors)
2. `npm run audit:legacy` (`0` GridFS references, `0` `*.herokuapp.com` endpoints)
3. Verify `POST /sign-cloudinary` rejects unauthenticated requests with `HTTP 401 Unauthorized` and returns `{ signature, timestamp, folder: "evidence-feed", ttl: 3600 }` when authenticated.
4. Verify `EvidencePostCard` renders native `loading="lazy"`, semantic `<button aria-pressed>`, and `0` console errors.

## 3. Strictly Forbidden Patterns
- **DO NOT** expose `CLOUDINARY_API_SECRET` or cloud storage secrets in client responses or bundles.
- **DO NOT** allow unauthenticated signature minting on `/sign-cloudinary` or `/api/v2/media/sign`.
- **DO NOT** import `gridfs-stream`, `multer-gridfs-storage`, `ReactDOM.render`, or `*.herokuapp.com`.
- **DO NOT** leave `console.log` / `console.warn` debugging artifacts in UI components.
