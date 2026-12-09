# Project Governance & Workflow Protocols — Lab 05 Homework 1 (`project-rules.md`)

> **MANDATORY ENGINEERING GOVERNANCE CONTRACT**
> This document establishes the non-negotiable development workflow, atomic Git commit policies, verification gates, code quality standards, AI collaboration constraints, and evidence governance for **Lab 05 Homework 1: `#JusticeForHimassTanVuu` Telemetry Reels Platform** (Web Application Development — MSIS207 / UIT, `24520225_NguyenBaoChinh_Lab05_HW1`).
>
> Companion Documents:
> - [`PROJECT_STRUCTURE.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/PROJECT_STRUCTURE.md) — Verified full-stack architecture, directory tree, Mongoose 8 schemas, Express 5 API contract, and React 19 UI components.
> - [`TASK_DECOMPOSITION.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/TASK_DECOMPOSITION.md) — Milestone breakdown (`G0`–`G6`) executing the 4-Stage Contract-First Loop.
> - [`AI_FAILURE_AUDIT.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/AI_FAILURE_AUDIT.md) — Root-cause audit of AI/media/tooling failure modes and empirical verification matrix.
> - [`README.md`](file:///Users/chinh/UIT%20lecture/WebApplicationDevelopment/Lab/Lab05/Homework/24520225_NguyenBaoChinh_Lab05_HW1/README.md) — Local setup, Code Contract Reference (Part 2, Slide 30), and verification commands.

---

## 1. Strict 4-Stage Contract-First Loop

All backend endpoints, database indexes, and frontend modules in this repository execute the **Strict 4-Stage Contract-First Loop**. Production code must follow explicitly defined API, schema, and UI contracts before implementation and refactoring.

```text
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   [1] CONTRACT   │ ──► │  [2] FAIL TEST   │ ──► │  [3] IMPLEMENT   │ ──► │   [4] REFACTOR   │
│  Define API,     │     │  Write failing   │     │  Write minimal   │     │  Clean code &    │
│  Schema & UI Spec│     │  test / gate     │     │  code to pass    │     │  keep gates green│
└──────────────────┘     └──────────────────┘     └──────────────────┘     └──────────────────┘
```

### Stage Protocol
1. **`[1] CONTRACT` — Define API, Schema, and Interface Specification**:
   - Explicitly declare Mongoose 8 schemas (`Reel`, `AppealSignature`), the compound unique index `{ reelId: 1, voterHash: 1 }`, REST endpoints (`GET /api/health`, `GET /api/v2/reels`, `GET /api/v2/case-timeline`, `PATCH /api/v2/reels/:id/endorse`), and UI contracts (`100dvh` scroll-snap, `IntersectionObserver`, Zero-Effect `useMemo` filtering, `AbortController`, Pure CSS `@keyframes` marquee, WCAG 2.2 AA).
   - Document boundary and error conditions: invalid `ObjectId` (`400`), short/missing `voterHash` (`400`), missing reel (`404`), duplicate `{ reelId, voterHash }` (`E11000` → `409 Conflict`), empty filter match (`0` clips + `Reset Filters`), and external media unavailability.
2. **`[2] FAIL TEST` — Verify Failing Checks Before Implementation**:
   - Establish automated and runtime checks (`server/tests/endorse.test.js` via `node --test` + `supertest`, `oxlint`, `vite build`, and live media checks) so regressions fail visibly with explicit status codes or diagnostics.
3. **`[3] IMPLEMENT` — Write Minimal Code Satisfying Contracts**:
   - Implement clean Express 5 ES modules (`"type": "module"`) and React 19 functional components/hooks without unnecessary third-party state or animation libraries.
4. **`[4] REFACTOR` — Clean Code While Maintaining Green Gates**:
   - Consolidate error handling (`errorHandler.js`), idempotent seeding (`$set` + `$setOnInsert`), and resilient media delivery (`/videos/evd-*.mp4`), then re-run every verification gate.

---

## 2. Atomic Git Commits

Every meaningful milestone or documentation artifact must be recorded as an isolated, atomic Git commit on `main`.

### 2.1. Mandatory Conventional Commit Syntax

```text
init: scaffold repo structure, gitignore, and env template
feat(backend): add Mongoose 8 models with unique {reelId, voterHash} index and Sept 23 2026 esports case seed
feat(backend): implement Express 5 API with idempotent atomic $inc endorse and HTTP 409 on E11000
feat(frontend): build 100dvh scroll-snap reels feed, IntersectionObserver 60fps playback, and CSS marquee Recoil HUD
feat(frontend): add zero-effect derived filtering with AbortController, WCAG 2.2 AA controls, and case timeline modal
test & docs: add idempotent atomic $inc integration test and Code Contract README
fix(media): replace 403 sample video URLs with local 60fps telemetry handcam MP4 clips

docs: define project governance
docs: document project structure
docs: add task decomposition
docs: record AI failure audit
```

### 2.2. Commit Hygiene Rules
- **One Isolated Scope Per Commit**: Each commit addresses a single logical layer or documentation artifact.
- **No Unrelated File Changes**: Never mix temporary scratch scripts, `.env` secrets, `node_modules/`, `client/dist/`, or `AVAssetWriter` staging artifacts (`*.sb-*`) into commits.
- **Shell Escaping for `$inc` in `zsh`**: Always wrap commit messages containing `$inc` in single quotes (`'...'`) or escape `\$inc` so `zsh` does not expand `$inc` to an empty string.
- **Immutable History**:
  - **NEVER** amend existing commits (`git commit --amend` is forbidden on historical commits).
  - **NEVER** rewrite Git history (`git rebase -i`, `git reset --hard`, `git filter-branch` are forbidden).
  - **NEVER** delete previous commits or force-push (`git push --force`).
- **Pre- and Post-Commit Inspection**: Verify `git status --short` before staging and inspect `git log --oneline -1` immediately after committing.

---

## 3. Mandatory Verification Gates

No code or documentation milestone is complete until all seven verification gates pass:

| Gate # | Verification Gate | Command / Method | Required Passing Criterion |
| :---: | :--- | :--- | :--- |
| **Gate 1** | **Database Seed & Indexes** | `npm --prefix server run seed` | Connects to `justice_himass_tanvuu`, syncs indexes (`Reel` + `AppealSignature`), reports `Total reels in DB: 4`. |
| **Gate 2** | **Backend Integration Test** | `npm --prefix server test` | `node --test tests/*.test.js` passes 100%: 1st `PATCH /endorse` returns `200` with atomic `$inc`, 2nd returns `409` (`code: 'E11000'`), count stays unchanged. |
| **Gate 3** | **Frontend Static Lint** | `npm --prefix client run lint` | `oxlint` exits `0` (`0 warnings`, `0 errors`). |
| **Gate 4** | **Frontend Production Build** | `npm --prefix client run build` | `vite build` exits `0` and bundles assets + `dist/videos/evd-*.mp4` into `client/dist/`. |
| **Gate 5** | **Runtime Media & API Check** | Live Express 5 (`:4000`) + Vite (`:5173`) + MongoDB (`:27017`) | All 4 reels return valid `/videos/evd-*.mp4` assets; `<video>` autoplays muted via `IntersectionObserver`. |
| **Gate 6** | **Secret & Artifact Hygiene** | `git status --short` & `git diff --check` | `.env`, `server/.env`, `node_modules/`, `client/dist/`, and `.DS_Store` are never tracked; zero conflict markers. |
| **Gate 7** | **Scope Isolation Check** | `git diff --staged` | Only files belonging to the current atomic commit are staged. |

---

## 4. Code Quality Rules

1. **Express 5 Native Async Error Forwarding**: Route handlers in `server/src/routes/reels.js` use `async/await` directly without `try/catch` boilerplate; thrown MongoDB errors (including duplicate key `11000`) flow directly into `errorHandler(err, _req, res, _next)`.
2. **Idempotent Atomic `$inc` Ordering**: Always insert `AppealSignature.create({ reelId, voterHash })` **before** executing `Reel.findByIdAndUpdate(id, { $inc: { endorseCount: 1 } }, { new: true })`. On duplicate `voterHash`, MongoDB throws `E11000` before `$inc` runs, preventing double-counting and returning HTTP `409`.
3. **Zero-Effect Derived Filtering**: Compute `filteredReels` synchronously during render via `useMemo` in `client/src/App.jsx`. Never duplicate filtered arrays in `useState` + `useEffect`.
4. **Abortable Network Requests**: Use `AbortController` in `useEffect` (`client/src/hooks/useReelsFeed.js`) and ignore `err.name === 'AbortError'` so component unmounts or re-runs under React `StrictMode` never cause stale state updates.
5. **Guarded Media Playback & Motion Accessibility**:
   - In `ReelCard.jsx`, enforce `videoEl.muted = true` when intersecting at `threshold: 0.75` and guard `videoEl.play()` with `.then(...).catch(...)`.
   - Implement the telemetry marquee purely via CSS `@keyframes telemetry-marquee` with `@media (prefers-reduced-motion: reduce)` fallback.
6. **WCAG 2.2 AA Compliance**:
   - Use native `<button type="button">` elements with `aria-pressed`, descriptive `aria-label`, visible `3px solid var(--cyan)` `:focus-visible` outlines, high-contrast dark surfaces, `role="status"` / `aria-live="polite"` status banners, and `role="dialog"` / `aria-modal="true"` for the timeline modal.

---

## 5. AI Collaboration Rules

AI agents operating in this repository must adhere to the following constraints:

1. **Inspect Before Acting**: Read existing `package.json`, source files, and `git log` before proposing or applying edits.
2. **Zero Fabrication Tolerance**: Never fabricate test outputs, bundle sizes, video availability, or commit hashes. Only state tool outputs and file paths directly observed in the current session.
3. **External Dependency Resiliency**: Verify external sample URLs before relying on them in demos; replace failing third-party assets (`HTTP 403`) with deterministic local assets under `client/public/videos/`.
4. **Documentation Synchronization**: Keep `PROJECT_STRUCTURE.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, `project-rules.md`, and `README.md` synchronized with the actual repository state.

---

## 6. Evidence Governance

All verification status entries (`PASS`, `[x]`) in `AI_FAILURE_AUDIT.md` and `TASK_DECOMPOSITION.md` must correspond to executed commands observed in this repository:
- Backend DB seed (`npm --prefix server run seed`)
- Backend integration test (`npm --prefix server test`)
- Frontend lint (`npm --prefix client run lint`)
- Frontend build (`npm --prefix client run build`)
- Direct MongoDB `reels` collection verification and Git log/status verification.

---

## 7. Git Safety Protocol

Before executing any Git operation, inspect repository state:

```bash
git status --short
git branch --show-current
git log --oneline -10
```

### Forbidden Destructive Commands
- **FORBIDDEN**: `git reset --hard`
- **FORBIDDEN**: `git clean -fd`
- **FORBIDDEN**: `git checkout -- .` / `git restore .` (when uncommitted changes exist)
- **FORBIDDEN**: `git commit --amend` (on existing commits)
- **FORBIDDEN**: `git rebase` / `git push --force`

Always stage explicit file paths (`git add <file>`) rather than blind wildcards when unrelated or sensitive files exist in the workspace.
