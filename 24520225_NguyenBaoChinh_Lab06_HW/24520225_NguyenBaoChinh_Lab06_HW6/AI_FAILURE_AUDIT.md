# AI Failure Audit — Lab 06 Homework 3 (`24520225_NguyenBaoChinh_Lab06_HW3`)

## Purpose
This document audits concrete AI code-generation, library-version hallucination, runtime, testing, and CI/CD failure modes encountered during **Homework 3 — Man Dan FC Streak Tracker, CI/CD & Sentry RUM Observability** (15% rubric weight). It records every real issue observed and fixed during implementation, all 5 core domain/observability/accessibility mitigations, measured runtime telemetry anomalies, and residual production hardening risks.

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
| **AF-10** | Production Hardening Gaps (Client-Only State, Blank Sentry DSN, Target Deploy URL, Sync Burst Loop, npm Advisories) | Medium | **Residual Risk** | `.env.example`, `README.md`, `src/App.tsx`, `package-lock.json` |

---

## 2. Detailed Analysis of Observed Fixes & Mitigated Failure Modes

### AF-01: Playwright Strict-Mode Locator Collision Between Telemetry Span & Story Heading
- **Failure Symptom**: On the first execution of `npm run ci:local`, E2E test #2 failed in Playwright strict mode:
  `Error: strict mode violation: getByText('Defensive spacing needs urgent overhaul') resolved to 2 elements`
  1. The live Sentry browser tracing span `<span>` in `TelemetryPanel.tsx` (`mandan.story.publish (ui.submit) — Defensive spacing needs urgent overhaul`).
  2. The newly rendered story heading `<h3 id="story-title-...">Defensive spacing needs urgent overhaul</h3>` in `FanReactionStories.tsx`.
- **Root Cause**: Using a broad `page.getByText(...)` assertion without role scoping in a UI that intentionally echoes submitted story headlines into the telemetry span list.
- **Verified Fix (`e2e/streak-tracker.spec.ts`, commit `dd57720`)**: Scoped the assertion to an unambiguous semantic ARIA heading locator:
  ```ts
  await expect(
    page.getByRole('heading', { name: 'Defensive spacing needs urgent overhaul' })
  ).toBeVisible();
  ```
- **Regression Guard**: Enforced by `npm run test:e2e` inside `npm run ci:local` and `.github/workflows/ci.yml` (`2/2` Chromium E2E tests passed, `evidence/02_ci_pipeline_vitest_eslint_playwright.png`).

### AF-02: Missing `package-lock.json` Breaking Reproducible `npm ci` in GitHub Actions
- **Failure Symptom**: Initial project scaffolding omitted `package-lock.json`, while `.github/workflows/ci.yml` executes `npm ci` (`Install dependencies`) which requires a committed lockfile and fails immediately without one.
- **Root Cause**: Commit #1 ran before `npm install`, so the generated lockfile was left untracked.
- **Verified Fix (`package-lock.json`, commit `dd57720`)**: Committed the exact resolved `package-lock.json` alongside `.github/workflows/ci.yml` and the E2E fix.
- **Regression Guard**: Lockfile versions are pinned and reproducible across local environments and GitHub Actions (`ubuntu-latest`, Node.js 22).

### AF-03: Nested Parent Git Repository Isolation Risk
- **Failure Symptom**: Running `git status` inside the newly created `24520225_NguyenBaoChinh_Lab06_HW3` directory initially resolved to an unrelated parent repository four levels up (`../../../../.git`), risking accidental staging or commits into the parent repo.
- **Root Cause**: Missing local `.git` boundary inside the standalone Homework 3 folder.
- **Verified Fix (commit `ec91eec`)**: Executed `git init -b main` inside the HW3 directory and verified `test "$(git rev-parse --show-toplevel)" = "$(pwd)"` before running any `git add` or `git commit`.

### AF-04: Unsorted Match Timestamps, Postponed Fixtures & Cup Matches Breaking Streak Calculation *(Original Entry #1)*
- **Failure Symptom**: An initial AI-generated `calculateLosingStreak` iterated directly over array order and broke on any match where `goalsFor === goalsAgainst` (including `0–0` `SCHEDULED` or `POSTPONED` fixtures), falsely resetting an active 6-match losing streak to `0`.
- **Root Cause**: Assumed API responses are always chronologically sorted and failed to filter on `status === 'FT'` and `competition === 'LEAGUE'`.
- **Verified Fix (`src/domain/streakEngine.ts`, commit `1ccd9d9`)**: Filtered strictly to `m.status === 'FT' && (!leagueOnly || m.competition === 'LEAGUE')` and sorted defensively by `Date.parse(a.playedAt) - Date.parse(b.playedAt)` before scanning consecutive losses.
- **Regression Guard**: Dedicated Vitest suite in `src/domain/streakEngine.test.ts` (`9/9` passed, including unsorted dates, `SCHEDULED`/`POSTPONED` exclusion, draw reset preserving `longestLosingStreak`, `HISTORIC_COLLAPSE` at 7 losses, and `CUP` match exclusion).

### AF-05: Outdated Sentry v7 `new BrowserTracing()` API Hallucination *(Original Entry #2)*
- **Failure Symptom**: AI boilerplate suggested importing `new BrowserTracing()` from `@sentry/tracing` (deprecated/removed in `@sentry/react` v8/v9), causing TypeScript strict compilation failures.
- **Root Cause**: Training-data lag referencing legacy Sentry SDK v7 APIs.
- **Verified Fix (`src/observability/sentryRum.ts`, commit `0a482fd`)**: Migrated to official `@sentry/react` v9 (`9.47.2`) functional integration `Sentry.browserTracingIntegration()`, `Sentry.startSpan()`, `Sentry.setMeasurement()`, `Sentry.addBreadcrumb()`, and `Sentry.ErrorBoundary`, paired with `web-vitals` v4 (`onLCP`, `onINP`, `onCLS` with `{ reportAllChanges: true }`).
- **Regression Guard**: Enforced by `tsc --noEmit` in `npm run build` and `.github/workflows/ci.yml`.

### AF-06: Vitest Discovering Playwright E2E Specs (`e2e/*.spec.ts`) *(Original Entry #3)*
- **Failure Symptom**: Running `vitest run` without explicit `exclude` attempted to execute Playwright `e2e/streak-tracker.spec.ts`, throwing `Playwright Test did not expect test.describe() to be called here`.
- **Root Cause**: Default Vitest discovery glob scans the entire repository.
- **Verified Fix (`vitest.config.ts`, commit `ec91eec`)**: Scoped Vitest explicitly to `include: ['src/**/*.test.ts']` and `exclude: ['e2e/**', 'node_modules/**']`.
- **Regression Guard**: Verified via `npm run ci:local` (`Test Files 1 passed (1)`, `Tests 9 passed (9)`) and `.github/workflows/ci.yml`.

### AF-07: Cumulative Layout Shift (`CLS`) During Matchday Story Inserts *(Original Entry #4)*
- **Failure Symptom**: Dynamically inserting new fan reaction stories and hydrating Core Web Vital badges caused vertical reflow spikes (`CLS > 0.12`).
- **Root Cause**: Stat cards and story tiles lacked reserved `min-height` dimensions before hydration/updates.
- **Verified Fix (`src/index.css`, commit `d622aa6`)**: Reserved explicit `min-height: 108px` on `.stat-box` and `min-height: 210px` on `.story-card`.
- **Regression Guard**: Continuously monitored via `onCLS` in `TelemetryPanel.tsx` and verified at **`CLS: 0`** in both `evidence/03_sentry_rum_web_vitals_spike.png` and `evidence/04_lighthouse_wcag_95_plus.png`.

### AF-08: WCAG 2.2 AA Touch Target & Color Contrast Compliance *(Original Entry #5)*
- **Failure Symptom**: Secondary action buttons defaulted to `32px` height and muted labels fell near `3.8:1` contrast ratio on dark surfaces.
- **Root Cause**: Generic dark-mode gray palette (`#64748b` on `#0f172a`) fails WCAG 2.2 AA `4.5:1`.
- **Verified Fix (`src/index.css`, `src/components/*.tsx`, commit `d622aa6`)**: Upgraded muted foreground to `#cbd5e1` (`> 10:1` on `#0f172a`), enforced `min-height: 44px` on all `.btn` controls, added `3px` `:focus-visible` outlines, `.skip-link`, `<header>`, `<nav aria-label>`, `<main>`, `<table caption>`, `<th scope="col">`, `role="status"` + `aria-live="polite"`, `aria-pressed` applause toggles, and explicit `<label htmlFor>` bindings.
- **Regression Guard**: Verified via real Lighthouse CLI audit achieving **Accessibility 100/100** (`Best Practices: 96`, `SEO: 91`, `evidence/04_lighthouse_wcag_95_plus.png`).

### AF-09: Observed `INP` Spike (`520 ms POOR`) & Local Lighthouse CPU Slowdown (`Performance: 66`)
- **Measurement Observed**:
  - Under the live simulated matchday traffic spike in headless Chromium (`evidence/03_sentry_rum_web_vitals_spike.png`), `web-vitals` reported `LCP: 244 ms (GOOD)`, **`INP: 520 ms (POOR)`**, and `CLS: 0 (GOOD)`.
  - In the local headless Lighthouse run (`evidence/04_lighthouse_wcag_95_plus.png`), Lighthouse flagged *"The tested device appears to have a slower CPU than Lighthouse expects"*, yielding `Performance: 66` (`TBT: 5,260 ms`, `Speed Index: 5.2 s`) despite fast `FCP: 0.8 s`, `LCP: 0.8 s`, and `CLS: 0`.
- **Root Cause**: `handleTrafficSpike()` in `src/App.tsx` executes 250 synchronous `calculateStreakMetrics()` calls on the main thread during click handling (compounded by React re-rendering under headless CPU throttling).
- **Disposition**: Recorded honestly in `evidence/03_sentry_rum_web_vitals_spike.png` and `evidence/04_lighthouse_wcag_95_plus.png` as genuine telemetry proving the RUM instrumentation catches `INP` degradation under burst load rather than hardcoding green numbers.

---

## 3. Residual Risks & Production Hardening Recommendations (`AF-10`)

1. **Client-Side-Only State (`src/App.tsx`)**:
   - *Current State*: Match records, league standings, applause toggles, and newly submitted fan reaction stories live solely in React `useState` and reset on page reload.
   - *Recommendation*: Back the domain engine with a REST/GraphQL API and persistent database (plus optimistic updates and server-side Zod validation) for multi-user matchday sync.
2. **Unconfigured Sentry Cloud DSN (`.env.example`)**:
   - *Current State*: `VITE_SENTRY_DSN` is blank by default, so `initSentryRum()` runs gracefully in local RUM telemetry mode without shipping envelopes to Sentry Cloud.
   - *Recommendation*: Inject a scoped project `VITE_SENTRY_DSN` and matching `VITE_APP_RELEASE` source maps via deployment environment variables for production alerting.
3. **Target Production URL Pending Public Deployment (`README.md`)**:
   - *Current State*: `vercel` CLI was unavailable in this local environment, so `VITE_PUBLIC_SITE_URL` (`https://man-dan-fc-streak-tracker.vercel.app`) remains a target placeholder while production verification ran against `http://127.0.0.1:4173` (`dist/` preview).
   - *Recommendation*: Deploy via `npx vercel --prod` (or GitHub-connected Vercel/Netlify import) and update `README.md` with the live deployed URL.
4. **Synchronous Main-Thread Traffic Spike Simulation (`src/App.tsx`)**:
   - *Current State*: The 250-iteration simulation loop runs synchronously in the UI event handler, raising `INP` under heavy load.
   - *Recommendation*: Offload bulk aggregation or telemetry batching to a Web Worker / `requestIdleCallback` queue to keep production `INP <= 200 ms`.
5. **Dependency Advisories & Tooling Notices (`package-lock.json`)**:
   - *Current State*: `npm install` reported `4 vulnerabilities (1 moderate, 1 high, 2 critical)`, a deprecation warning on `eslint@9.39.5`, and an `allow-scripts` notice for `esbuild@0.25.12` (`postinstall: node install.js`).
   - *Recommendation*: Audit advisories via `npm audit`, upgrade affected transitive/dev packages when safe, and explicitly review install scripts in CI.
