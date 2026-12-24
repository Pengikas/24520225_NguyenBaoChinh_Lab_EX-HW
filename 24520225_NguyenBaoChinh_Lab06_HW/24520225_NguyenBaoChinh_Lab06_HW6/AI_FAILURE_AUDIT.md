# AI Failure Audit — Lab 06 Homework 6 (`24520225_NguyenBaoChinh_Lab06_HW6`)

## Purpose
This document audits concrete AI code-generation, library-version hallucination, runtime, testing, and CI/CD failure modes encountered across the inherited **Lab 06 — Homework 3** baseline and **Homework 6** upgrades (Full-Stack CI Quality Pipeline, Real-Time Sentry Error & Web Vitals Monitoring, and Production Accessibility & Streak Accuracy). It records every real defect observed and fixed, verified mitigations, observed telemetry metrics, and residual production hardening risks.

---

## 1. Summary Matrix

| ID | Failure Mode | Severity | Status | Codebase Reference |
| :--- | :--- | :--- | :--- | :--- |
| **AF-01** | Playwright Strict-Mode Locator Collision Between Telemetry Span & Story Heading | High | **Observed & Fixed** | `e2e/streak-tracker.spec.ts` (`dd57720`, `a8e632f`) |
| **AF-02** | Missing `package-lock.json` Breaking Reproducible `npm ci` in GitHub Actions | Medium | **Observed & Fixed** | `package-lock.json`, `.github/workflows/ci.yml` (`dd57720`, `a8e632f`) |
| **AF-03** | Nested Parent Git Repository Isolation Risk (`../../../../.git`) | High | **Observed & Fixed** | Isolated `git init -b main` (`ec91eec`) |
| **AF-04** | Unsorted Match Timestamps, `SCHEDULED`/`POSTPONED` Fixtures & `CUP` Matches Corrupting Streak Count | High | **Mitigated & Verified** | `src/domain/streakEngine.ts`, `src/domain/streakEngine.test.ts` (`1ccd9d9`) |
| **AF-05** | Outdated Sentry v7 `new BrowserTracing()` API Hallucination (`@sentry/tracing`) | High | **Mitigated & Verified** | `src/observability/sentryRum.ts` (`0a482fd`), `src/lib/observability.ts` (`5fa7b7d`) |
| **AF-06** | Vitest Discovering Playwright E2E Specs (`e2e/*.spec.ts`) | Medium | **Mitigated & Verified** | `vitest.config.ts` (`ec91eec`) |
| **AF-07** | Cumulative Layout Shift (`CLS`) During Matchday Story Inserts & Vital Hydration | Medium | **Mitigated & Verified** | `src/index.css` (`d622aa6`), `evidence/hw6_02..03` |
| **AF-08** | WCAG 2.2 AA Touch Target Height & Muted Text Contrast Regressions | Medium | **Mitigated & Verified** | `src/index.css`, `src/components/*.tsx` (`d622aa6`, `50d63c7`), `evidence/hw6_03` |
| **AF-09** | Main-Thread `INP` Spike (`520 ms POOR` in HW3) & Local Lighthouse CPU Slowdown (`HW3: 66` / `HW6: 84`) | Low | **Observed Runtime Metric** | `src/App.tsx`, `evidence/03..04`, `evidence/hw6_02..03` |
| **AF-10** | Production Hardening Gaps (Client-Only State, Blank Sentry DSN, Target Deploy URL, Sync Burst Loop, npm Advisories) | Medium | **Residual Risk** | `.env.example`, `README.md`, `src/App.tsx`, `package-lock.json` |
| **AF-11** | Vitest `vi.spyOn` Failing on Non-Configurable ESM Module Namespace Exports in `@sentry/react` v9 | High | **Observed & Fixed (HW6)** | `src/lib/observability.test.ts` (`5fa7b7d`) |
| **AF-12** | Strict `noUnusedLocals` / ESLint Violations After Delegating `initSentryRum()` to `initObservability()` | Medium | **Mitigated & Verified (HW6)** | `src/observability/sentryRum.ts` (`5fa7b7d`) |
| **AF-13** | Lighthouse Weight-0 Accessibility Advisory (`label-content-name-mismatch`) Alongside 100/100 Score | Low | **Observed Advisory (HW6)** | `src/components/FanReactionStories.tsx`, `evidence/hw6_03` |

---

## 2. Detailed Analysis of Observed Fixes & Mitigated Failure Modes

### AF-01: Playwright Strict-Mode Locator Collision Between Telemetry Span & Story Heading
- **Failure Symptom**: On the first execution of `npm run ci:local` during HW3, E2E test #2 failed in Playwright strict mode:
  `Error: strict mode violation: getByText('Defensive spacing needs urgent overhaul') resolved to 2 elements`
  1. The live Sentry browser tracing span `<span>` in `TelemetryPanel.tsx` (`mandan.story.publish (ui.submit) — Defensive spacing needs urgent overhaul`).
  2. The newly rendered story heading `<h3 id="story-title-...">Defensive spacing needs urgent overhaul</h3>` in `FanReactionStories.tsx`.
- **Root Cause**: Using a broad `page.getByText(...)` assertion without role scoping in a UI that intentionally echoes submitted story headlines into the telemetry span list.
- **Verified Fix (`e2e/streak-tracker.spec.ts`, commit `dd57720`)**: Scoped the assertion to an unambiguous semantic ARIA heading locator (`page.getByRole('heading', { name: 'Defensive spacing needs urgent overhaul' })`).
- **Regression Guard**: Enforced by `npx playwright test` inside `npm run ci:local` and `.github/workflows/ci.yml` (**3/3** Chromium E2E tests passed in HW6, `evidence/hw6_01_fullstack_ci_quality_pipeline.png` and `evidence/hw6_03_wcag_lighthouse_and_e2e_streak_edge.png`).

### AF-02: Missing `package-lock.json` Breaking Reproducible `npm ci` in GitHub Actions
- **Failure Symptom**: Initial scaffolding omitted `package-lock.json`, while `.github/workflows/ci.yml` executes `npm ci`, which requires a committed lockfile and fails immediately without one.
- **Root Cause**: Initial commit ran before `npm install`, leaving the generated lockfile untracked.
- **Verified Fix (`package-lock.json`, commit `dd57720`)**: Committed the resolved `package-lock.json` alongside `.github/workflows/ci.yml`.
- **Regression Guard**: Lockfile versions are pinned and reproducible across local environments and GitHub Actions (`Full-Stack CI Quality Pipeline`, job `quality-gate`, Node.js 20).

### AF-03: Nested Parent Git Repository Isolation Risk
- **Failure Symptom**: Running `git status` inside the standalone directory initially resolved to an unrelated parent repository four levels up (`../../../../.git`), risking accidental staging or commits into the parent repo.
- **Root Cause**: Missing local `.git` boundary inside the standalone homework folder.
- **Verified Fix (commit `ec91eec`)**: Executed `git init -b main` and verified `test "$(git rev-parse --show-toplevel)" = "$(pwd)"` before running any `git add` or `git commit`.

### AF-04: Unsorted Match Timestamps, Postponed Fixtures & Cup Matches Breaking Streak Calculation
- **Failure Symptom**: An initial AI-generated `calculateLosingStreak` iterated directly over array order and broke on any match where `goalsFor === goalsAgainst` (including `0–0` `SCHEDULED` or `POSTPONED` fixtures), falsely resetting an active 6-match losing streak to `0`.
- **Root Cause**: Assumed API responses are always chronologically sorted and failed to filter on `status === 'FT'` and `competition === 'LEAGUE'`.
- **Verified Fix (`src/domain/streakEngine.ts`, commit `1ccd9d9`)**: Filtered strictly to `m.status === 'FT' && (!leagueOnly || m.competition === 'LEAGUE')` and sorted defensively by `Date.parse(a.playedAt) - Date.parse(b.playedAt)` before scanning consecutive losses.
- **Regression Guard**: Covered by `src/domain/streakEngine.test.ts` (9/9 passed) as part of `npm run test` (**12/12 passed**) and Playwright E2E draw/loss/win streak-edge assertions (**3/3 passed**).

### AF-05: Outdated Sentry v7 `new BrowserTracing()` API Hallucination
- **Failure Symptom**: AI boilerplate suggested importing `new BrowserTracing()` from `@sentry/tracing` (deprecated/removed in `@sentry/react` v8/v9), causing TypeScript strict compilation failures.
- **Root Cause**: Training-data lag referencing legacy Sentry SDK v7 APIs.
- **Verified Fix (`src/observability/sentryRum.ts`, commit `0a482fd`; `src/lib/observability.ts`, commit `5fa7b7d`)**: Standardized on official `@sentry/react` v9 (`9.47.2`) functional integration `Sentry.browserTracingIntegration()`, `tracePropagationTargets`, `Sentry.startSpan()`, `Sentry.setMeasurement()`, `Sentry.addBreadcrumb()`, `Sentry.captureException()`, and `Sentry.ErrorBoundary`, paired with `web-vitals` v4 (`onLCP`, `onINP`, `onCLS` with `{ reportAllChanges: true }`).
- **Regression Guard**: Enforced by `tsc --noEmit` in `npm run build` and `.github/workflows/ci.yml`.

### AF-06: Vitest Discovering Playwright E2E Specs (`e2e/*.spec.ts`)
- **Failure Symptom**: Running `vitest run` without explicit `exclude` attempted to execute Playwright `e2e/streak-tracker.spec.ts`, throwing `Playwright Test did not expect test.describe() to be called here`.
- **Root Cause**: Default Vitest discovery glob scans the entire repository.
- **Verified Fix (`vitest.config.ts`, commit `ec91eec`)**: Scoped Vitest explicitly to `include: ['src/**/*.test.ts']` and `exclude: ['e2e/**', 'node_modules/**']`.
- **Regression Guard**: Verified via `npm run ci:local` (`Test Files 2 passed (2)`, `Tests 12 passed (12)`) and `.github/workflows/ci.yml`.

### AF-07: Cumulative Layout Shift (`CLS`) During Matchday Story Inserts
- **Failure Symptom**: Dynamically inserting new fan reaction stories and hydrating Core Web Vital badges caused vertical reflow spikes (`CLS > 0.12`).
- **Root Cause**: Stat cards and story tiles lacked reserved `min-height` dimensions before hydration/updates.
- **Verified Fix (`src/index.css`, commit `d622aa6`)**: Reserved explicit `min-height: 108px` on `.stat-box` and `min-height: 210px` on `.story-card`.
- **Regression Guard**: Continuously monitored via `onCLS` in `TelemetryPanel.tsx` and verified at **`CLS: 0`** in `evidence/hw6_02_sentry_error_and_web_vitals_monitoring.png` and `evidence/hw6_03_wcag_lighthouse_and_e2e_streak_edge.png`.

### AF-08: WCAG 2.2 AA Touch Target & Color Contrast Compliance
- **Failure Symptom**: Secondary action buttons defaulted to `32px` height and muted labels fell near `3.8:1` contrast ratio on dark surfaces.
- **Root Cause**: Generic dark-mode gray palette (`#64748b` on `#0f172a`) fails WCAG 2.2 AA `4.5:1`.
- **Verified Fix (`src/index.css`, `src/components/*.tsx`, commits `d622aa6`, `50d63c7`)**: Upgraded muted foreground to `#cbd5e1` (`> 10:1` on `#0f172a`), enforced `min-height: 44px` on all `.btn` controls (including the HW6 `Test Sentry Exception` `.btn--danger` button), added `3px` `:focus-visible` outlines, `.skip-link`, semantic landmarks, `<table caption>`, `<th scope="col">`, `role="status"` + `aria-live="polite"`, `aria-pressed` applause toggles, and explicit `<label htmlFor>` bindings.
- **Regression Guard**: Verified via real Lighthouse CLI audit achieving **Accessibility 100/100** (`Best Practices: 96`, `SEO: 91`, `evidence/hw6_03_wcag_lighthouse_and_e2e_streak_edge.png`).

### AF-09: Observed `INP` Spike & Local Lighthouse CPU Slowdown
- **Measurements Observed**:
  - **HW3 baseline**: Under simulated matchday spike in headless Chromium (`evidence/03_sentry_rum_web_vitals_spike.png`), `web-vitals` reported `LCP: 244 ms (GOOD)`, `INP: 520 ms (POOR)`, and `CLS: 0 (GOOD)`; Lighthouse reported `Performance: 66` (`TBT: 5,260 ms`, `FCP: 0.8 s`, `LCP: 0.8 s`, `CLS: 0`).
  - **HW6 verification**: Live `TelemetryPanel` capture (`evidence/hw6_02_sentry_error_and_web_vitals_monitoring.png`) recorded `LCP: 224 ms (GOOD)`, `INP: 176 ms (GOOD)`, and `CLS: 0 (GOOD)`; Lighthouse CLI (`evidence/hw6_03_wcag_lighthouse_and_e2e_streak_edge.png`) flagged *"The tested device appears to have a slower CPU than Lighthouse expects"*, yielding `Performance: 84` (`LCP: 0.8 s`, `CLS: 0`, `TBT: 660 ms`).
- **Root Cause**: `handleTrafficSpike()` in `src/App.tsx` executes 250 synchronous `calculateStreakMetrics()` calls on the main thread during click handling (compounded by React re-rendering under local CPU contention).
- **Disposition**: Recorded honestly in both HW3 and HW6 evidence screenshots as genuine telemetry rather than hardcoded scores.

### AF-11: Vitest `vi.spyOn` Failing on Non-Configurable ESM Namespace Exports (`@sentry/react` v9) *(New — HW6)*
- **Failure Symptom**: Executing the initial `src/lib/observability.test.ts` snippet under Vitest failed 2 of 3 tests with:
  ```text
  TypeError: Cannot spy on export "setMeasurement". Module namespace is not configurable in ESM.
  Caused by: TypeError: Cannot redefine property: setMeasurement

  TypeError: Cannot spy on export "captureException". Module namespace is not configurable in ESM.
  Caused by: TypeError: Cannot redefine property: captureException
  ```
- **Root Cause**: `@sentry/react@9.47.2` exposes native ESM module namespace bindings under `"type": "module"`, which Vitest cannot monkey-patch with `vi.spyOn(Sentry, ...)`.
- **Verified Fix (`src/lib/observability.test.ts`, commit `5fa7b7d`)**: Replaced `vi.spyOn` with a module-level mock keeping `src/lib/observability.ts` 100% unchanged and strictly compliant with the Homework 6 Code Contract:
  ```ts
  vi.mock('@sentry/react', () => ({
    init: vi.fn(),
    browserTracingIntegration: vi.fn(() => ({ name: 'BrowserTracing' })),
    setMeasurement: vi.fn(),
    captureException: vi.fn(),
  }));
  ```
  Paired with `beforeEach(() => vi.clearAllMocks())` and `vi.mocked(Sentry.captureException).mockReturnValueOnce('evt_test_123')`.
- **Regression Guard**: Enforced by `npm run test` (**12/12 passed**, including `src/lib/observability.test.ts` **3/3 passed**) in `npm run ci:local` and `.github/workflows/ci.yml`.

### AF-12: Strict `noUnusedLocals` / ESLint Violations After Delegating `initSentryRum()` *(New — HW6)*
- **Failure Symptom**: Naively replacing only the `Sentry.init({ ... })` block inside `src/observability/sentryRum.ts` with `initObservability()` would leave local `dsn`, `environment`, `release`, and `tracesSampleRate` declarations unused, failing `tsc --noEmit` (`noUnusedLocals: true`) and ESLint (`@typescript-eslint/no-unused-vars`).
- **Root Cause**: Partial refactoring during Code Contract extraction leaves orphaned configuration variables.
- **Verified Fix (`src/observability/sentryRum.ts`, commit `5fa7b7d`)**: Removed the redundant local declarations from `initSentryRum()` so all SDK initialization config lives solely in `src/lib/observability.ts`.
- **Regression Guard**: Verified clean under `npm run typecheck` (0 errors) and `npm run lint` (0 errors / 0 warnings).

### AF-13: Lighthouse Weight-0 Accessibility Advisory (`label-content-name-mismatch`) *(New — HW6)*
- **Observation**: The real HW6 Lighthouse CLI audit on `http://127.0.0.1:4173` achieved **Accessibility 100/100** (**26 passed audits**, **0 scored failures**) while emitting **1 weight-0 binary advisory**:
  `label-content-name-mismatch` (*"Elements with visible text labels do not have matching accessible names."*), originating from the inherited `FanReactionStories.tsx` applause toggle button where `aria-label` differs from the exact visible label text.
- **Root Cause**: Descriptive `aria-label` text improves screen-reader context for story applause counts but does not verbatim include the visible button string.
- **Disposition**: Disclosed transparently in `evidence/hw6_03_wcag_lighthouse_and_e2e_streak_edge.png` (`Passed audits: 26 • Scored failures: 0 (weight-0 advisory: 1)`) and tracked under residual hardening below.

---

## 3. Residual Risks & Production Hardening Recommendations (`AF-10`)

1. **Client-Side-Only State (`src/App.tsx`)**: Match records, league standings, applause toggles, and newly submitted fan reaction stories live solely in React `useState` and reset on page reload. Back with a REST/GraphQL API and persistent database (with server-side Zod validation) for multi-user matchday sync.
2. **Unconfigured Sentry Cloud DSN (`.env.example`)**: `VITE_SENTRY_DSN` is blank by default, so `initObservability()` runs cleanly in local telemetry mode without shipping envelopes to Sentry Cloud (producing local Event IDs such as `2b782bd9992b44c29eba10fd115c9593` in `evidence/hw6_02`). Inject a scoped project `VITE_SENTRY_DSN` and upload source maps matching `VITE_APP_RELEASE` in production.
3. **Target Production URL Pending Public Deployment (`README.md`)**: Local verification ran against `http://127.0.0.1:4173` (`dist/` preview). Deploy via `npx vercel --prod` (or GitHub-connected Vercel/Netlify import) and update `README.md` with the live deployed URL.
4. **Synchronous Main-Thread Traffic Spike Simulation (`src/App.tsx`)**: Offload the 250-iteration simulation loop to a Web Worker / `requestIdleCallback` queue to prevent `INP` spikes under heavy CPU contention.
5. **Dependency Advisories & Tooling Notices (`package-lock.json`)**: Audit reported advisories via `npm audit`, upgrade affected transitive/dev packages when safe, and explicitly review `esbuild` install scripts in CI.
6. **Align Applause Button Accessible Name (`FanReactionStories.tsx`, from `AF-13`)**: Include the exact visible text prefix inside the button's `aria-label` (WCAG 2.5.3 Label in Name) to eliminate the remaining weight-0 Lighthouse advisory.
