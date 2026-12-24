# AI Failure Audit — Lab 06 Homework 6 (`24520225_NguyenBaoChinh_Lab06_HW6`)

## Purpose
This document audits concrete AI code-generation, library-version hallucination, runtime, testing, and CI/CD failure modes encountered across the inherited **Lab 06 — Homework 3** baseline and **Homework 6** upgrades (Full-Stack CI Quality Pipeline, Real-Time Sentry Error & Web Vitals Monitoring, and Production Accessibility & Streak Accuracy) (15% rubric weight). Every audited entry follows the mandatory **4-part post-mortem contract** (Slides 18 & 29): **(1) Prompt issued**, **(2) Faulty AI output**, **(3) Architectural root-cause explanation**, and **(4) Verified manual fix applied**.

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
| **AF-10** | Production Hardening Gaps (Client-Only State, Blank Sentry DSN, Sync Burst Loop, npm Advisories; Live URL Deployed) | Low | **Residual Risk / Partially Resolved** | `.env.example`, `README.md`, `src/App.tsx`, `package-lock.json` |
| **AF-11** | Vitest `vi.spyOn` Failing on Non-Configurable ESM Module Namespace Exports in `@sentry/react` v9 | High | **Observed & Fixed (HW6)** | `src/lib/observability.test.ts` (`5fa7b7d`) |
| **AF-12** | Strict `noUnusedLocals` / ESLint Violations After Delegating `initSentryRum()` to `initObservability()` | Medium | **Mitigated & Verified (HW6)** | `src/observability/sentryRum.ts` (`5fa7b7d`) |
| **AF-13** | Lighthouse Weight-0 Accessibility Advisory (`label-content-name-mismatch`) Alongside 100/100 Score | Low | **Observed Advisory (HW6)** | `src/components/FanReactionStories.tsx`, `evidence/hw6_03` |

---

## 2. Detailed 4-Part Post-Mortem Analysis (`AF-01`–`AF-09`, `AF-11`–`AF-13`)

### AF-01: Playwright Strict-Mode Locator Collision Between Telemetry Span & Story Heading
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Assert the newly submitted fan reaction headline is visible in Playwright E2E."*
- **(2) Faulty AI output**: `await expect(page.getByText('Defensive spacing needs urgent overhaul')).toBeVisible();` (matches 2 nodes: trace `<span>` and `<h3>`).
- **(3) Architectural root-cause explanation**: Unscoped text locators collide when telemetry echoes submitted story headlines.
- **(4) Verified manual fix applied (`dd57720`, `a8e632f`)**: Scoped to `page.getByRole('heading', { name: 'Defensive spacing needs urgent overhaul' })` (`3/3` Playwright E2E passed, `evidence/hw6_01` & `hw6_03`).

### AF-02: Missing `package-lock.json` Breaking Reproducible `npm ci` in GitHub Actions
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Create initial commit and `.github/workflows/ci.yml` running `npm ci`."*
- **(2) Faulty AI output**: `run: npm ci` before `package-lock.json` was tracked.
- **(3) Architectural root-cause explanation**: `npm ci` requires a committed lockfile for deterministic installs.
- **(4) Verified manual fix applied (`dd57720`, `a8e632f`)**: Committed `package-lock.json` alongside `.github/workflows/ci.yml` (`Full-Stack CI Quality Pipeline`, job `quality-gate`).

### AF-03: Nested Parent Git Repository Isolation Risk
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Initialize local Git tracking inside the standalone homework folder."*
- **(2) Faulty AI output**: Running `git add .` before `git init -b main` (resolved to `../../../../.git`).
- **(3) Architectural root-cause explanation**: Git walks parent directories when no local `.git` exists.
- **(4) Verified manual fix applied (`ec91eec`)**: Ran `git init -b main` and verified `git rev-parse --show-toplevel` equals repo root.

### AF-04: Unsorted Match Timestamps, Postponed Fixtures & Cup Matches Breaking Streak Calculation
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Compute Man Dan FC's consecutive losing streak from match records."*
- **(2) Faulty AI output**: Iterating raw array order and resetting on `0–0` `SCHEDULED`/`POSTPONED` fixtures.
- **(3) Architectural root-cause explanation**: Failed to filter `status === 'FT'`, `competition === 'LEAGUE'`, and sort by `playedAt`.
- **(4) Verified manual fix applied (`1ccd9d9`)**: Added strict filtering and chronological sort in `src/domain/streakEngine.ts` (`9/9` Vitest tests passed).

### AF-05: Outdated Sentry v7 `new BrowserTracing()` API Hallucination
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Configure `@sentry/react` browser tracing and Core Web Vitals."*
- **(2) Faulty AI output**: `import { BrowserTracing } from '@sentry/tracing'; new BrowserTracing()`.
- **(3) Architectural root-cause explanation**: Legacy Sentry v7 class API was removed in v8/v9.
- **(4) Verified manual fix applied (`0a482fd`, `5fa7b7d`)**: Standardized on `@sentry/react` v9 `Sentry.browserTracingIntegration()`, `tracePropagationTargets`, `trackCoreWebVitals`, and `Sentry.captureException` in `src/lib/observability.ts`.

### AF-06: Vitest Discovering Playwright E2E Specs (`e2e/*.spec.ts`)
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Configure Vitest alongside Playwright E2E specs in `e2e/`."*
- **(2) Faulty AI output**: Default `vitest.config.ts` without excluding `e2e/**`.
- **(3) Architectural root-cause explanation**: Default globs pick up `*.spec.ts` files belonging to Playwright.
- **(4) Verified manual fix applied (`ec91eec`)**: Set `include: ['src/**/*.test.ts']` and `exclude: ['e2e/**', 'node_modules/**']` (`12/12` Vitest tests passed).

### AF-07: Cumulative Layout Shift (`CLS`) During Matchday Story Inserts
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Render KPI boxes and dynamic fan reaction story cards."*
- **(2) Faulty AI output**: `.stat-box` and `.story-card` CSS rules with no reserved `min-height`.
- **(3) Architectural root-cause explanation**: Dynamic hydration causes vertical reflow spikes (`CLS > 0.12`).
- **(4) Verified manual fix applied (`d622aa6`)**: Set `min-height: 108px` (`.stat-box`) and `210px` (`.story-card`); verified `CLS: 0` (`evidence/hw6_02..03`).

### AF-08: WCAG 2.2 AA Touch Target & Color Contrast Compliance
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Style dark-mode action buttons and muted helper labels."*
- **(2) Faulty AI output**: `32px` button height and `#64748b` muted text on `#0f172a` (`~3.8:1` contrast).
- **(3) Architectural root-cause explanation**: Violates WCAG 2.2 AA touch target size and `4.5:1` contrast minimum.
- **(4) Verified manual fix applied (`d622aa6`, `50d63c7`)**: Upgraded `--muted` to `#cbd5e1` (`> 10:1`), `min-height: 44px` on `.btn`, `:focus-visible`, `.skip-link`, and `aria-pressed`. Verified Lighthouse **Accessibility `100/100`** (`evidence/hw6_03`).

### AF-09: Observed `INP` Spike & Local Lighthouse CPU Slowdown
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Add a matchday traffic spike simulator for Sentry RUM testing."*
- **(2) Faulty AI output**: Synchronous 250-iteration `calculateStreakMetrics()` burst inside click handler.
- **(3) Architectural root-cause explanation**: Main-thread contention raises `INP` under throttled CPU (`HW3: 520 ms POOR`, `HW6: 176 ms GOOD`; Lighthouse `Performance: 84` with CPU slowdown warning).
- **(4) Verified manual fix applied (`evidence/hw6_02..03`)**: Preserved transparently as genuine live telemetry proving RUM captures real latency; Web Worker offloading tracked in `AF-10`.

### AF-11: Vitest `vi.spyOn` Failing on Non-Configurable ESM Namespace Exports (`@sentry/react` v9) *(New — HW6)*
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Write Vitest unit tests verifying `trackCoreWebVitals` calls `Sentry.setMeasurement` and `captureProductionException` calls `Sentry.captureException`."*
- **(2) Faulty AI output**:
  ```ts
  const spy = vi.spyOn(Sentry, 'setMeasurement');
  // TypeError: Cannot spy on export "setMeasurement". Module namespace is not configurable in ESM.
  ```
- **(3) Architectural root-cause explanation**: `@sentry/react@9.47.2` ships native ESM module namespace bindings under `"type": "module"`, which Vitest cannot monkey-patch via `vi.spyOn(Sentry, ...)`.
- **(4) Verified manual fix applied (`src/lib/observability.test.ts`, `5fa7b7d`)**: Replaced `vi.spyOn` with a module-level `vi.mock('@sentry/react', () => ({ init: vi.fn(), browserTracingIntegration: vi.fn(() => ({ name: 'BrowserTracing' })), setMeasurement: vi.fn(), captureException: vi.fn() }))` paired with `beforeEach(() => vi.clearAllMocks())`. Verified `npm run test` (**12/12 passed**, `evidence/hw6_01`).

### AF-12: Strict `noUnusedLocals` / ESLint Violations After Delegating `initSentryRum()` *(New — HW6)*
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Refactor `src/observability/sentryRum.ts` to delegate `Sentry.init(...)` to `initObservability()` from `src/lib/observability.ts`."*
- **(2) Faulty AI output**:
  ```ts
  const dsn = import.meta.env.VITE_SENTRY_DSN; // orphaned unused locals!
  const environment = 'development';
  initObservability();
  ```
- **(3) Architectural root-cause explanation**: Partial refactoring leaves orphaned config locals that fail `tsc --noEmit` (`noUnusedLocals: true`) and ESLint `@typescript-eslint/no-unused-vars`.
- **(4) Verified manual fix applied (`src/observability/sentryRum.ts`, `5fa7b7d`)**: Removed the redundant local declarations so initialization config lives solely in `src/lib/observability.ts`. Verified clean `npm run typecheck` and `npm run lint` (`0` errors / `0` warnings).

### AF-13: Lighthouse Weight-0 Accessibility Advisory (`label-content-name-mismatch`) *(New — HW6)*
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Run Chrome Lighthouse audit against `http://127.0.0.1:4173` and record accessibility results."*
- **(2) Faulty AI output**:
  ```tsx
  <button aria-label={`Applaud fan story by ${story.fanName}`}>👍 {story.applauseCount}</button>
  ```
- **(3) Architectural root-cause explanation**: `aria-label` provides helpful screen-reader context but omits the exact visible button text string (`label-content-name-mismatch` weight-0 advisory under WCAG 2.5.3 Label in Name).
- **(4) Verified manual fix applied (`evidence/hw6_03`, documented)**: Disclosed transparently in `hw6_03_wcag_lighthouse_and_e2e_streak_edge.png` (`Accessibility: 100/100`, `26 passed audits`, `0 scored failures`, `1 weight-0 advisory`) and queued in `AF-10` residual hardening.

---

## 3. Residual Risks & Production Hardening Recommendations (`AF-10`)

1. **Client-Side-Only State (`src/App.tsx`)**: Back state with a persistent API/database for multi-user matchday sync.
2. **Unconfigured Sentry Cloud DSN (`.env.example`)**: Inject a real `VITE_SENTRY_DSN` and upload source maps in production.
3. **Live Production URL — ✅ Deployed & Verified**: Shipped live on Vercel at `https://lab06-hw6-mandan-fc-observability.vercel.app` (updated in `README.md` and `.env.example`).
4. **Synchronous Main-Thread Traffic Spike Simulation (`src/App.tsx`)**: Move bulk simulation to a Web Worker / `requestIdleCallback`.
5. **Dependency Advisories & Tooling Notices (`package-lock.json`)**: Audit via `npm audit` and review `esbuild` install scripts in CI.
6. **Align Applause Button Accessible Name (`FanReactionStories.tsx`, from `AF-13`)**: Include the visible count prefix in `aria-label` to eliminate the weight-0 Lighthouse advisory.
