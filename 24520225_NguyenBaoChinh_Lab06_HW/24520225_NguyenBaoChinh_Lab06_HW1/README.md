# Homework 1: `#JusticeForHimassTanVuu` Media Social Platform

Full-stack **React 19 + TypeScript Strict + Express 5 + Mongoose 8 + Signed Direct Media Upload + Firebase Auth + Pusher Delta-Sync** social evidence platform (`24520225_NguyenBaoChinh_Lab06_HW1`).

## Architecture Overview

```mermaid
flowchart LR
  FE["React 19 Client (Vite + TS Strict + Zod)"] -->|"1. POST /api/v2/media/sign (Bearer Token)"| API["Express 5 API"]
  API -->|"2. Verify Token (HTTP 401 Guard)"| FB["Firebase Admin / Local Dev Guard"]
  API -->|"3. Signed Params / Presigned PUT"| Cloud["Cloudinary / Cloudflare R2 / S3 / Local HMAC"]
  FE -->|"4. Native FormData + Progress"| Cloud
  FE -->|"5. POST /api/v2/posts (metadata + CDN URL)"| API
  API -->|"6. Persist (timestamps: true, createdAt: -1)"| DB["MongoDB 8 (Mongoose 8)"]
  API -->|"7. Delta Events (post:created / liked / commented)"| Pusher["Pusher / Local WS Relay"]
  Pusher --> FE
```

## Tech Stack
- **Shared (`shared/`)**: `@justice/shared` Zod v3 runtime schemas & DTOs
- **Server (`server/`)**: Express 5, Mongoose 8, Firebase Admin v13, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, Cloudinary v2, Pusher v5, `ws`
- **Client (`client/`)**: React 19 (`createRoot`), Vite 6, TypeScript 5.8 (`strict: true`), Firebase v11 Modular SDK, `pusher-js` v8, `lucide-react`

## Quick Start & Verification
```bash
cp .env.example server/.env
npm install
npm run build:shared
npm run typecheck
npm run audit:legacy
npm run dev:server   # http://localhost:5050
npm run dev:client   # http://localhost:5173
```

## Evidence Summary
See `evidence/EVIDENCE_REPORT.md` and `evidence/00_cli_api_verification_log.txt`:
- `01_overview_and_pusher_connected.png` — Main UI, Stories Carousel & live Pusher connection
- `02_auth_middleware_http_401.png` — Unauthenticated `HTTP 401` guard proof
- `03_zod_validation_errors.png` — Client-side Zod validation alerts
- `04_stories_carousel_modal.png` — Accessible Story modal (`role="dialog"`)
- `05_signed_formdata_upload_published.png` — Signed native `FormData` upload & deduplicated post
- `06_wcag_aria_pressed_and_comments.png` — WCAG 2.2 AA (`<button>`, `aria-pressed`, `aria-expanded`, Zod comments)
- `07_pusher_realtime_delta_sync.png` — Real-time cross-tab Pusher delta-sync with 0 duplicates
- `08_express5_mongoose8_health_indexes.png` — `/api/v2/health` confirming Express 5 & `{ createdAt: -1 }` index
