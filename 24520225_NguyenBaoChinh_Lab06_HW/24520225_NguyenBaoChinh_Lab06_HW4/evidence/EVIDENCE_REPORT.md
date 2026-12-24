# Evidence Report — Homework 1: `#JusticeForHimassTanVuu` Media Social Platform

## Summary Checklist (8/8 Criteria Passed)

| # | Requirement | Status | Evidence File |
| :---: | :--- | :---: | :--- |
| 1 | Modern React 19 Core (`createRoot`, TS Strict, Zod validation) | PASS | `./03_zod_validation_errors.png`, `./00_cli_api_verification_log.txt` |
| 2 | Social Evidence Interface (Stories carousel, WCAG 2.2 AA `<button>`, `aria-pressed`, stable `_id`, 0 console errors) | PASS | `./01_overview_and_pusher_connected.png`, `./04_stories_carousel_modal.png`, `./06_wcag_aria_pressed_and_comments.png` |
| 3 | Upload Experience (Native `FormData`, real-time progress bar, dynamic optimistic updates) | PASS | `./05_signed_formdata_upload_published.png` |
| 4 | Real-Time Synchronization (Pusher delta-sync, automatic cleanup, duplicate prevention) | PASS | `./07_pusher_realtime_delta_sync.png` |
| 5 | Modern Server Architecture (Express 5 + Mongoose 8 Post schema, `{ createdAt: -1 }`, `timestamps: true`) | PASS | `./08_express5_mongoose8_health_indexes.png` |
| 6 | Secure Direct Upload Route (`POST /api/v2/media/sign` short-lived signed params/URL) | PASS | `./05_signed_formdata_upload_published.png`, `./00_cli_api_verification_log.txt` |
| 7 | Authorization Middleware (Firebase v10+ Bearer Token; reject unauthenticated with HTTP 401) | PASS | `./02_auth_middleware_http_401.png`, `./00_cli_api_verification_log.txt` |
| 8 | Zero Legacy Debt (0 GridFS libraries, 0 `*.herokuapp.com` endpoints, v2 contracts & Git commits) | PASS | `./00_cli_api_verification_log.txt` |

---

## 1. Modern React 19 Core (`createRoot`, TS Strict, Zod Validation)

- `client/src/main.tsx` uses React 19 `createRoot` (`react@^19.1.0`, `react-dom@^19.1.0`).
- `npm run typecheck` passes with `0` errors across `@justice/shared`, `@justice/server`, and `@justice/client` under TypeScript `"strict": true`.
- Client-side Zod validation blocks invalid post submissions and renders accessible `role="alert"` messages:

![Zod client-side validation errors](./03_zod_validation_errors.png)

## 2. Social Evidence Interface (Stories Carousel, WCAG 2.2 AA, 0 Console Errors)

- Overview with Incident Stories Carousel, Submit Evidence Media composer, and Live Social Evidence Feed:

![Overview and Stories Carousel](./01_overview_and_pusher_connected.png)

- Accessible Story Viewer modal (`role="dialog"`, `aria-modal="true"`, Escape & arrow-key navigation):

![Stories Carousel Modal](./04_stories_carousel_modal.png)

- WCAG 2.2 AA DOM inspection on Chrome:
  - Semantic `<article>` cards keyed by unique MongoDB `_id` (`allArticleIdsUnique: true`, 0 duplicates)
  - Support button: `<button>` with `aria-pressed="true"`
  - Save button: `<button>` with `aria-pressed="true"`
  - Comments toggle: `<button>` with `aria-expanded="true"`
  - `6/6` `<img>` elements have non-empty `alt` text (`emptyAltCount: 0`)
  - `0` console errors across the entire session

![WCAG 2.2 AA Post Card interactions](./06_wcag_aria_pressed_and_comments.png)

## 3. Upload Experience (Native `FormData`, Real-Time Progress Bar & Optimistic Updates)

- `POST /api/v2/media/sign` (`200 OK`) -> Direct native `FormData` upload via `XMLHttpRequest` (`xhr.upload.onprogress`, `201 Created`) -> `POST /api/v2/posts` (`201 Created`, `_id: 6b2ced911f747659c0c9f0d9`).
- Reconciles optimistic update with persisted `_id` with `0` duplicates:

![Signed FormData Upload Published](./05_signed_formdata_upload_published.png)

## 4. Real-Time Synchronization (Pusher Delta-Sync, Cleanup & Duplicate Prevention)

- Published a new post from a second tab; Tab 1 (`Pusher: connected`) updated live without reload (`Live Social Evidence Feed (4)`, `0` duplicates):

![Pusher Real-Time Delta-Sync](./07_pusher_realtime_delta_sync.png)

## 5. Modern Server Architecture (Express 5 + Mongoose 8 `{ createdAt: -1 }`, `timestamps: true`)

- Live `GET http://localhost:5050/api/v2/health` confirms `expressVersion: "5.x"` and `postIndexes: [{"_id":1},{"authorUid":1},{"createdAt":-1}]`:

![Express 5 and Mongoose 8 Indexes](./08_express5_mongoose8_health_indexes.png)

## 6. Secure Direct Upload Route (`POST /api/v2/media/sign`)

- Authenticated `POST /api/v2/media/sign` issues short-lived (120s) signed upload credentials (`provider`, `method`, `uploadUrl`, `expiresAt`, `objectKey`, `fields.signature`). Full response recorded in `./00_cli_api_verification_log.txt`.

## 7. Authorization Middleware (Firebase v10+ Bearer Token -> HTTP 401)

- Clicking **Test 401 Guard** while signed out triggers `POST /api/v2/media/sign` without a Bearer token -> rejected with **HTTP `401 Unauthorized`**:

![HTTP 401 Guard Proof](./02_auth_middleware_http_401.png)

- Verified via CLI (`curl -i`) that both `POST /api/v2/media/sign` and `POST /api/v2/posts` return `HTTP/1.1 401 Unauthorized` when unauthenticated (see `./00_cli_api_verification_log.txt`).

## 8. Zero Legacy Debt & Local Git History

- `npm run audit:legacy` output: `Zero Legacy Debt Audit PASSED: 0 GridFS references, 0 *.herokuapp.com endpoints.`
- Full commit log (`git log --oneline --stat`) and all CLI verification outputs are saved in `./00_cli_api_verification_log.txt`.
