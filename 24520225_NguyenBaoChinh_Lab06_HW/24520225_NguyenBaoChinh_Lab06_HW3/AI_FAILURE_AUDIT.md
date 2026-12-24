# AI Failure Audit — Lab 06 Homework 3 (`24520225_NguyenBaoChinh_Lab06_HW3`)

## Purpose
This document audits concrete AI code-generation, library-version hallucination, runtime, testing, and CI/CD failure modes encountered during **Homework 3 — Man Dan FC Streak Tracker, CI/CD & Sentry RUM Observability** (15% rubric weight). Every audited entry follows the mandatory **4-part post-mortem contract** (Slides 18 & 29): **(1) Prompt issued**, **(2) Faulty AI output**, **(3) Architectural root-cause explanation**, and **(4) Verified manual fix applied**.

---

## 1. Summary Matrix

| ID | Failure Mode | Severity | Status | Codebase Reference |
| :--- | :--- | :--- | :--- | :--- |
| **AF-01** | Playwright Strict-Mode Locator Collision Between Telemetry Span & Story Heading | High | **Observed & Fixed** | `e2e/streak-tracker.spec.ts` (`dd57720`) |
| **AF-02** | Missing `package-lock.json` Breaking Reproducible `npm ci` in GitHub Actions | Medium | **Observed & Fixed** | `package-lock.json`, `.github/workflows/ci.yml` (`dd57720`) |
| **AF-03** | Nested Parent Git Repository Isolation Risk (`../../../../.git`) | High | **Observed & Fixed** | Isolated `git init -b main` (`ec91eec`) |
| **AF-04** | Unsorted Match Timestamps, `SCHEDULED`/`POSTPONED` Fixtures & `CUP` Matches Corrupting Streak Count | High | **Mitigated & Verified** | `src/domain/streakEngine.ts`, `src/domain/streakEngine.test.ts` (`1ccd9d9`) |
| **AF-05** | Outdated Sentry v7 `new BrowserTracing()` API Hallucination (`@sentry/tracing`) | High | **Mitigated & Verified** | `src/observability/sentryRum.ts` (`0a482fd`) |
| **AF-06** | Vitest Discovering Playwright E2E Specs (`e2e/*.spec.ts`) | Medium | **Mitigated & Verified** | `vitest.config.ts` (`ec91eec`) |
| **AF-07** | Cumulative Layout Shift (`CLS`) During Matchday Story Inserts & Vital Hydration | Medium | **Mitigated & Verified** | `src/index.css` (`d622aa6`), `evidence/03..04` |
| **AF-08** | WCAG 2.2 AA Touch Target Height & Muted Text Contrast Regressions | Medium | **Mitigated & Verified** | `src/index.css`, `src/components/*.tsx` (`d622aa6`), `evidence/04` |
| **AF-09** | Main-Thread `INP` Spike (`520 ms POOR`) & Local Lighthouse CPU Slowdown (`Performance: 66`) | Low | **Observed Runtime Metric** | `src/App.tsx`, `evidence/03..04` |
| **AF-10** | Production Hardening Gaps (Client-Only State, Blank Sentry DSN, Sync Burst Loop, npm Advisories; Live URL Deployed) | Low | **Residual Risk / Partially Resolved** | `.env.example`, `README.md`, `src/App.tsx`, `package-lock.json` |

---

## 2. Detailed 4-Part Post-Mortem Analysis (`AF-01`–`AF-09`)

### AF-01: Playwright Strict-Mode Locator Collision Between Telemetry Span & Story Heading
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Write a Playwright E2E test verifying a newly published fan reaction story headline becomes visible on the page."*
- **(2) Faulty AI output**:
  ```ts
  await expect(page.getByText('Defensive spacing needs urgent overhaul')).toBeVisible();
  // Error: strict mode violation: resolved to 2 elements (<span> trace + <h3> heading)
  ```
- **(3) Architectural root-cause explanation**: Using an unscoped `getByText(...)` assertion collides when the telemetry span list intentionally echoes submitted story headlines alongside the rendered `<h3>` story card.
- **(4) Verified manual fix applied (`e2e/streak-tracker.spec.ts`, `dd57720`)**: Scoped the assertion to an unambiguous ARIA role locator `page.getByRole('heading', { name: 'Defensive spacing needs urgent overhaul' })`. Verified `2/2` Chromium E2E tests passing (`evidence/02_ci_pipeline_vitest_eslint_playwright.png`).

### AF-02: Missing `package-lock.json` Breaking Reproducible `npm ci` in GitHub Actions
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Create the initial commit and GitHub Actions workflow `.github/workflows/ci.yml` running `npm ci`."*
- **(2) Faulty AI output**:
  ```yaml
  - name: Install dependencies
    run: npm ci # Fails immediately when package-lock.json is not committed
  ```
- **(3) Architectural root-cause explanation**: Commit #1 ran before `npm install`, leaving `package-lock.json` untracked while `npm ci` requires a deterministic lockfile in the repository.
- **(4) Verified manual fix applied (`package-lock.json`, `dd57720`)**: Committed the resolved `package-lock.json` alongside `.github/workflows/ci.yml` for reproducible CI installs on `ubuntu-latest`.

### AF-03: Nested Parent Git Repository Isolation Risk
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Initialize local Git tracking inside `24520225_NguyenBaoChinh_Lab06_HW3`."*
- **(2) Faulty AI output**:
  ```bash
  git add . && git commit -m "init" # resolved to parent ../../../../.git!
  ```
- **(3) Architectural root-cause explanation**: Without running `git init -b main` inside the standalone folder first, Git walks upward and stages files into an unrelated ancestor repository.
- **(4) Verified manual fix applied (`ec91eec`)**: Executed `git init -b main` inside `24520225_NguyenBaoChinh_Lab06_HW3` and verified `git rev-parse --show-toplevel` matches the HW3 root before committing.

### AF-04: Unsorted Match Timestamps, Postponed Fixtures & Cup Matches Breaking Streak Calculation
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Write a function calculating Man Dan FC's consecutive losing streak from match records."*
- **(2) Faulty AI output**:
  ```ts
  for (const m of matches) {
    streak = m.goalsFor < m.goalsAgainst ? streak + 1 : 0; // breaks on 0-0 SCHEDULED/POSTPONED & unsorted dates!
  }
  ```
- **(3) Architectural root-cause explanation**: Assumed API responses are pre-sorted chronologically and ignored `status === 'FT'` and `competition === 'LEAGUE'`, falsely resetting active losing streaks on future/postponed fixtures or cup wins.
- **(4) Verified manual fix applied (`src/domain/streakEngine.ts`, `1ccd9d9`)**: Filtered strictly to `m.status === 'FT' && (!leagueOnly || m.competition === 'LEAGUE')` and sorted by `Date.parse(a.playedAt) - Date.parse(b.playedAt)`. Verified by `src/domain/streakEngine.test.ts` (`9/9` passed).

### AF-05: Outdated Sentry v7 `new BrowserTracing()` API Hallucination
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Instrument `@sentry/react` with browser tracing and Core Web Vitals tracking."*
- **(2) Faulty AI output**:
  ```ts
  import { BrowserTracing } from '@sentry/tracing'; // removed in Sentry v8/v9!
  Sentry.init({ integrations: [new BrowserTracing()] });
  ```
- **(3) Architectural root-cause explanation**: Training-data lag referencing legacy Sentry SDK v7 class-based integration instead of the functional v9 API.
- **(4) Verified manual fix applied (`src/observability/sentryRum.ts`, `0a482fd`)**: Migrated to official `@sentry/react` v9 `Sentry.browserTracingIntegration()`, `Sentry.startSpan()`, `Sentry.setMeasurement()`, and `web-vitals` v4 (`onLCP`, `onINP`, `onCLS`). Verified via `tsc --noEmit` (`0` errors).

### AF-06: Vitest Discovering Playwright E2E Specs (`e2e/*.spec.ts`)
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Configure Vitest unit testing alongside Playwright E2E specs in `e2e/`."*
- **(2) Faulty AI output**:
  ```ts
  export default defineConfig({ test: { environment: 'node' } }); // runs e2e/*.spec.ts!
  ```
- **(3) Architectural root-cause explanation**: Default Vitest discovery globs match `*.spec.ts` across the entire repo, attempting to execute Playwright tests under Vitest's runner.
- **(4) Verified manual fix applied (`vitest.config.ts`, `ec91eec`)**: Scoped Vitest explicitly to `include: ['src/**/*.test.ts']` and `exclude: ['e2e/**', 'node_modules/**']`. Verified `npm run ci:local` (`9/9` Vitest tests, `2/2` Playwright E2E).

### AF-07: Cumulative Layout Shift (`CLS`) During Matchday Story Inserts
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Render stat KPI boxes and dynamic post-match fan reaction story cards."*
- **(2) Faulty AI output**:
  ```css
  .stat-box { padding: 1rem; } /* no min-height reserved -> CLS reflow spikes */
  .story-card { padding: 1rem; }
  ```
- **(3) Architectural root-cause explanation**: Cards without reserved vertical dimensions shift surrounding content when new stories or vital measurements hydrate asynchronously (`CLS > 0.12`).
- **(4) Verified manual fix applied (`src/index.css`, `d622aa6`)**: Reserved `min-height: 108px` on `.stat-box` and `min-height: 210px` on `.story-card`. Verified `CLS: 0` in `evidence/03_sentry_rum_web_vitals_spike.png` and `evidence/04_lighthouse_wcag_95_plus.png`.

### AF-08: WCAG 2.2 AA Touch Target & Color Contrast Compliance
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Style dark-mode action buttons and muted helper text for the crisis tracker."*
- **(2) Faulty AI output**:
  ```css
  .btn { padding: 0.35rem 0.7rem; } /* ~32px height (< 44px touch target) */
  .stat-label { color: #64748b; }  /* ~3.8:1 on #0f172a (< 4.5:1 AA) */
  ```
- **(3) Architectural root-cause explanation**: Compact buttons violate WCAG 2.2 AA target-size ergonomics and mid-slate muted labels fail normal-text contrast ratios.
- **(4) Verified manual fix applied (`src/index.css`, `src/components/*.tsx`, `d622aa6`)**: Upgraded `--muted` to `#cbd5e1` (`> 10:1` on `#0f172a`), enforced `min-height: 44px` on `.btn`, added `:focus-visible`, `.skip-link`, `<table caption>`, `aria-pressed`, and `<label htmlFor>`. Verified Chrome Lighthouse **Accessibility: `100/100`** (`evidence/04_lighthouse_wcag_95_plus.png`).

### AF-09: Observed `INP` Spike (`520 ms POOR`) & Local Lighthouse CPU Slowdown (`Performance: 66`)
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Add a matchday traffic spike simulator button to stress-test Sentry RUM telemetry."*
- **(2) Faulty AI output**:
  ```ts
  for (let i = 0; i < 250; i += 1) {
    checksum += calculateStreakMetrics(matches).currentLosingStreak + i; // synchronous main-thread burst
  }
  ```
- **(3) Architectural root-cause explanation**: Running 250 synchronous calculations inside a click handler blocks the main thread under headless CPU throttling, pushing `INP` to `520 ms (POOR)` and Lighthouse `TBT` to `5,260 ms`.
- **(4) Verified manual fix applied (`evidence/03..04`, documented)**: Preserved honestly as genuine live telemetry proving RUM detects `INP` degradation under burst load rather than hardcoding fake green metrics; offloading to a Web Worker is tracked in `AF-10`.

---

## 3. Residual Risks & Production Hardening Recommendations (`AF-10`)

1. **Client-Side-Only State (`src/App.tsx`)**: Back domain state with a persistent API/database for multi-user matchday sync.
2. **Unconfigured Sentry Cloud DSN (`.env.example`)**: Supply a scoped `VITE_SENTRY_DSN` and matching release source maps in production.
3. **Live Production URL — ✅ Deployed & Verified**: Shipped live on Vercel at `https://lab06-hw3-mandan-fc-tracker.vercel.app` (updated in `README.md` and `.env.example`).
4. **Synchronous Main-Thread Traffic Spike Simulation (`src/App.tsx`)**: Move bulk simulation/batching to a Web Worker / `requestIdleCallback` to keep production `INP <= 200 ms`.
5. **Dependency Advisories & Tooling Notices (`package-lock.json`)**: Audit via `npm audit` and review `esbuild` install scripts in CI.
