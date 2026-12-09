# AI Failure Audit — Lab 05 Homework 1 (`#JusticeForHimassTanVuu`)

## 1. Project Context

This audit documents the complete engineering history, contract verification, and real failure-mode root-cause analysis for **Lab 05 — Homework 1: `#JusticeForHimassTanVuu` Telemetry Reels Platform** (`24520225_NguyenBaoChinh_Lab05_HW1`, MSIS207 / UIT).

The platform integrates:
- **Backend (`server/`)**: Express `^5.3.0`, Mongoose `^8.24.13`, local MongoDB (`:27017`, database `justice_himass_tanvuu`), compound unique index `{ reelId: 1, voterHash: 1 }`, atomic `$inc`, and Express 5 native async error forwarding mapping `E11000` → **HTTP 409 Conflict**.
- **Frontend (`client/`)**: React `^19.3.1`, Vite `v8.4.2`, `100dvh` vertical scroll-snap reels feed, `IntersectionObserver` (`threshold: 0.75`) playback, Pure CSS `@keyframes` Recoil HUD, Zero-Effect `useMemo` derived filtering, `AbortController`, WCAG 2.2 AA controls, and local 60fps H.264 MP4 clips (`client/public/videos/evd-*.mp4`).

Companion documents:
- [`PROJECT_STRUCTURE.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/PROJECT_STRUCTURE.md) — Verified full-stack architecture, directory tree, and Code Contract Reference.
- [`TASK_DECOMPOSITION.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/TASK_DECOMPOSITION.md) — Contract-First milestone roadmap (`G0`–`G6`).
- [`project-rules.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/project-rules.md) — Mandatory engineering governance, 7 verification gates, and Git safety rules.

---

## 2. Backend & Database Integrity Audit

1. **Compound Unique Index (`AppealSignature`)**:
   - Audited in [`server/src/models/AppealSignature.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/models/AppealSignature.js): declares `appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true })`.
   - Both [`server/src/seed.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/seed.js) and [`server/src/index.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/index.js) call `syncIndexes()` before serving requests so the unique index is always enforced even on fresh databases.
2. **Signature-First Ordering & Atomic `$inc` (`PATCH /api/v2/reels/:id/endorse`)**:
   - Audited in [`server/src/routes/reels.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/routes/reels.js): validates `mongoose.isValidObjectId(id)` (`400`), `voterHash` string length `>= 8` (`400`), and `Reel.exists({ _id: id })` (`404`).
   - Inserts `AppealSignature.create({ reelId: id, voterHash: voterHash.trim() })` **before** calling `Reel.findByIdAndUpdate(id, { $inc: { endorseCount: 1 } }, { new: true })`. Duplicate requests throw MongoDB `E11000` prior to `$inc`, preventing race-condition double increments.
3. **Express 5 Native Async Error Forwarding**:
   - Audited in [`server/src/middleware/errorHandler.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/middleware/errorHandler.js): checks `err?.code === 11000` and responds with HTTP `409` `{ error: 'DUPLICATE_ENDORSEMENT', code: 'E11000', message: ... }`, alongside `CastError` (`400`) and `ValidationError` (`400`).
4. **Idempotent Metadata Seeding**:
   - Audited in [`server/src/seed.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/server/src/seed.js): uses `{ $set: metadata, $setOnInsert: { endorseCount } }` so updating clip URLs or telemetry metadata never clobbers accumulated user endorsements.

---

## 3. Frontend Architecture, Media & Accessibility Audit

1. **`100dvh` Vertical Scroll-Snap & Pure CSS Marquee**:
   - Audited in [`client/src/index.css`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/client/src/index.css): `.reels-feed` uses `height: 100dvh; scroll-snap-type: y mandatory;` and `.reel-slide` uses `height: 100dvh; scroll-snap-align: start; scroll-snap-stop: always;`.
   - `@keyframes telemetry-marquee` runs in pure CSS without JavaScript timers and resets cleanly under `@media (prefers-reduced-motion: reduce)`.
2. **Guarded `IntersectionObserver` Playback**:
   - Audited in [`client/src/components/ReelCard.jsx`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/client/src/components/ReelCard.jsx): sets `videoEl.muted = true` before calling `videoEl.play()`, guards the returned `Promise` with `.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))`, and pauses on intersection exit or unmount.
3. **Zero-Effect Derived Filtering & `AbortController`**:
   - Audited in [`client/src/App.jsx`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/client/src/App.jsx): computes `filteredReels` synchronously via `useMemo` from `[reels, selectedPlayer, selectedStage]`.
   - Audited in [`client/src/hooks/useReelsFeed.js`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/client/src/hooks/useReelsFeed.js): cancels in-flight fetches on cleanup with `AbortController` and ignores `AbortError`.
4. **Filter Combination Semantics & Empty State**:
   - With the 4 seeded reels (`Himass` in `PGS Grand Finals` & `PUBG Nations Cup`; `TanVuu` in `PGS Group Stage` & `Handcam Audit Lab`), AND-combining `TanVuu` + `PGS Grand Finals` (or `PUBG Nations Cup`) yields `0 clip(s)` and renders [`ReelsFeed.jsx`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/client/src/components/ReelsFeed.jsx)'s accessible empty state with a `Reset Filters` button.

---

## 4. AI Failure Categories

| ID | Failure | Root Cause | Impact | Detection | Prevention / Fix |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AF-01** | **External Sample MP4 URLs Returning HTTP 403** | Seed initially used external `commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBigger*.mp4` URLs without verifying live HTTP status. | Browser rendered HUD (`4 clip(s)`) over a black `<video>` frame stuck on `PLAY 60fps`. | Reported via user screenshot and confirmed via `curl -sSI` returning `HTTP/2 403`. | Generated 4 local `1280x720` `60fps` H.264 MP4 clips under `client/public/videos/` and updated `caseData.js` (`commit 0617532`). |
| **AF-02** | **Non-Updating `$setOnInsert` in `seed.js`** | `seed.js` originally placed the entire `item` inside `$setOnInsert`, leaving stale `videoUrl` values untouched on existing DB documents. | Re-seeding did not replace the `403` URLs in MongoDB `justice_himass_tanvuu`. | Identified before re-seeding when updating `caseData.js`. | Split `const { endorseCount, ...metadata } = item` and used `{ $set: metadata, $setOnInsert: { endorseCount } }` (`commit 0617532`). |
| **AF-03** | **AppKit `NSAttributedString.draw` Off-Main-Thread Crash (SIGSEGV 139)** | First Swift media-generator draft called AppKit `NSAttributedString.draw(at:)` inside an `AVAssetWriter` background `DispatchQueue` callback. | Process exited with code `139` after rendering only the first MP4 clip. | Caught immediately in `task-120` Swift stack trace (`CTLineCreateWithAttributedString` / `UIFoundation`). | Replaced AppKit drawing with thread-safe `CoreGraphics` + `CoreText` (`CTLineDraw`) compiled via `swiftc -O`, rendering all 4 MP4 clips cleanly. |
| **AF-04** | **Leftover `AVAssetWriter` Staging Artifacts (`*.sb-*`)** | `AVAssetWriter` created temporary `.sb-*` files inside `client/public/videos/` during interrupted/completed writes. | Would bloat `client/public/videos/` and Git commit `0617532` if committed blindly. | Detected via `ls -lh client/public/videos/`. | Removed `client/public/videos/*.sb-*` prior to staging and building. |
| **AF-05** | **Shell `$inc` Expansion Risk in `zsh` Commit Messages** | Double-quoted commit messages containing `$inc` in `zsh` expand `$inc` as an empty shell variable. | Commit messages would silently lose the `$inc` token (`atomic  endorse`). | Checked commit commands during Steps 3 & 6. | Wrapped commit messages containing `$inc` in single quotes (`'...'`) (`commits 7431e65`, `ccc53df`). |
| **AF-06** | **User Confusion on Sparse AND Filter Combinations** | Only 4 clips exist in `SEED_REELS` (2 for `Himass`, 2 for `TanVuu` across disjoint stages), so selecting `TanVuu` + `PGS Grand Finals` / `PUBG Nations Cup` yields `0 clip(s)`. | User saw `"No telemetry clips match this filter"` and asked why those 2 views were empty. | Reported via 2 user screenshots. | Explained the 2×2 disjoint seed matrix and verified `Reset Filters` recovery flow. |
| **AF-07** | **Browser Autoplay Muted-State Guard** | React `<video muted={isMuted}>` attribute synchronization can lag initial DOM readiness in some browsers before `IntersectionObserver` triggers `play()`. | Autoplay could be blocked by browser autoplay policies if `videoEl.muted` isn't explicitly `true`. | Hardened proactively in `ReelCard.jsx` during media fix. | Set `videoEl.muted = true` before `videoEl.play()` inside `IntersectionObserver` and switched to `preload="auto"` (`commit 0617532`). |

---

## 5. Verification Matrix

All verification entries below were executed directly against the repository after edits and observed with exit code `0`:

| Scope | Verification Gate | Command / Check Executed | Observed Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **Database Seed** | Idempotent seed & index sync | `npm --prefix server run seed` | `[MongoDB] Connected: justice_himass_tanvuu` & `[Seed] Total reels in DB: 4` | **PASS** |
| **MongoDB State** | Verify `videoUrl` in `reels` collection | `(cd server && node -e "...collection('reels').find(...)...")` | All 4 documents (`EVD-HIM-001`..`EVD-TVU-004`) store `/videos/evd-*.mp4` | **PASS** |
| **Backend API** | Atomic `$inc` & `E11000` → `409` integration test | `npm --prefix server test` | `node --test`: 1/1 passed (`200` → `11`, `409` `E11000`, DB stays `11`) | **PASS** |
| **Frontend Lint** | Static analysis (`oxlint`) | `npm --prefix client run lint` | `Found 0 warnings and 0 errors. Finished in 25ms on 9 files with 104 rules` | **PASS** |
| **Frontend Build** | Production bundle & MP4 asset copy | `npm --prefix client run build` | `vite build` transformed 22 modules in `625ms`; bundled 4 MP4s (`629K`–`636K`) in `client/dist/videos/` | **PASS** |
| **Git Hygiene** | Clean atomic commits & ignored secrets | `git status` & `git log --oneline` | `main` branch clean; `server/.env`, `node_modules/`, `client/dist/` untracked | **PASS** |

---

## 6. Lessons Learned

1. **Verify Third-Party Sample Media Before Shipping**: External CDN sample URLs can begin returning `403` at any time; bundling deterministic local MP4 assets in `client/public/videos/` eliminates network fragility during live demos.
2. **Make Seeds Safe for Schema & Asset Evolution**: Using `$set` for static metadata/URLs paired with `$setOnInsert` for mutable counters (`endorseCount`) makes re-seeding safe during active development without dropping or resetting user signatures.
3. **Database Unique Constraints Are the Authoritative Concurrency Guard**: Enforcing `{ reelId: 1, voterHash: 1 }` in MongoDB and executing `AppealSignature.create()` prior to `$inc` guarantees idempotency under concurrent clicks without application-level locks.
4. **Separate Thread-Safe Graphics Primitives from AppKit UI APIs**: On macOS, `CoreGraphics` + `CoreText` (`CTLineDraw`) executes reliably in compiled `AVAssetWriter` pipelines where AppKit `NSAttributedString.draw` crashes off the main thread.
