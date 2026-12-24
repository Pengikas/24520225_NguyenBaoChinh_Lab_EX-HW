# Task Decomposition — Lab 06 Homework 6 (`24520225_NguyenBaoChinh_Lab06_HW6`)

Detailed Work Breakdown Structure (WBS) for **`24520225_NguyenBaoChinh_Lab06_HW6`**, tracing both the inherited `Lab06_HW3` foundation (Phases 0–6) and the **Homework 6 Code Contract** upgrades (Phases 7–11) to exact local Git commits on `main` and strictly unique 1-to-1 evidence screenshots.

---

## 1. Phase Overview

| Phase | Scope | Git Commit(s) | Status |
| :--- | :--- | :--- | :--- |
| **Phase 0** *(HW3 Base)* | Initialize isolated React 19 + TS strict project, ESLint 9, Vitest, Playwright, and `.env.example` | `ec91eec` | Done |
| **Phase 1** *(HW3 Base)* | Implement Man Dan FC streak engine, relegation delta calculator, seed data, and 9 Vitest edge regression tests | `1ccd9d9` | Done |
| **Phase 2** *(HW3 Base)* | Instrument `@sentry/react` v9 `browserTracingIntegration()` and `web-vitals` v4 (`LCP`, `INP`, `CLS`) | `0a482fd` | Done |
| **Phase 3** *(HW3 Base)* | Build WCAG 2.2 AA dashboard UI (`StreakHero`, `StandingsTable`, `FanReactionStories`, `TelemetryPanel`) & zero-CLS CSS | `d622aa6` | Done |
| **Phase 4** *(HW3 Base)* | Add Playwright E2E suite (strict-mode locator fix), initial `.github/workflows/ci.yml`, `package-lock.json`, `README.md`, and `AI_FAILURE_AUDIT.md` | `dd57720` | Done |
| **Phase 5** *(HW3 Base)* | Run HW3 `ci:local`, Lighthouse audit (**Accessibility 100**), and capture 6 HW3 evidence PNGs | `491bbda` | Done |
| **Phase 6** *(HW3 Base)* | Author initial HW3 engineering documentation (`PROJECT_STRUCTURE.md`, `project-rules.md`, `TASK_DECOMPOSITION.md`, expanded `AI_FAILURE_AUDIT.md`) | `ef57cb8`, `36e1286`, `d0df145`, `f5857dc`, `d35c138` | Done |
| **Phase 7** *(HW6)* | Implement `src/lib/observability.ts` (`TRACE_PROPAGATION_TARGETS`, `initObservability`, `trackCoreWebVitals`, `captureProductionException`), `src/lib/observability.test.ts` (ESM `vi.mock` fix), and delegate `src/observability/sentryRum.ts` | `5fa7b7d` | Done |
| **Phase 8** *(HW6)* | Upgrade `src/components/TelemetryPanel.tsx` to show `Propagation Targets`, **Test Sentry Exception** button, and live `sentry-captured-exception` banner with Event ID | `50d63c7` | Done |
| **Phase 9** *(HW6)* | Standardize `package.json` (`test` script + updated `ci:local`), align `.github/workflows/ci.yml` (`Full-Stack CI Quality Pipeline` / `quality-gate`), and add draw/Sentry E2E test #3 | `a8e632f` | Done |
| **Phase 10** *(HW6)* | Capture 3 strictly unique 1-to-1 HW6 evidence PNGs (`hw6_01..03`) verified against `npm run ci:local`, live preview, and Lighthouse (`Accessibility: 100/100`) | `3176182` | Done |
| **Phase 11** *(HW6)* | Update all 4 English engineering docs (`PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md`) to match HW6 codebase and commits | `927188b`, `e21b140`, `a60ba6f`, *(this commit)* | Done |

---

## 2. Detailed Task Breakdown

### Inherited `Lab06_HW3` Foundation (Phases 0–6: `ec91eec` → `d35c138`)
- **Phase 0 (`ec91eec`)**: Isolated `git init -b main` repository, `.gitignore`, `.env.example`, strict `tsconfig.json`, `vite.config.ts` (`:5174`), `vitest.config.ts` (`src/**/*.test.ts`, excluding `e2e/**`), `playwright.config.ts` (`:4173`), `eslint.config.js`, `index.html`, and `src/vite-env.d.ts`.
- **Phase 1 (`1ccd9d9`)**: Pure domain engine (`src/domain/streakEngine.ts`), seed data (`src/domain/seedData.ts`), and 9 Vitest edge regression tests (`src/domain/streakEngine.test.ts`).
- **Phase 2 (`0a482fd`)**: Initial `@sentry/react` v9 + `web-vitals` v4 telemetry hub (`src/observability/sentryRum.ts`).
- **Phase 3 (`d622aa6`)**: WCAG 2.2 AA dark-theme zero-CLS stylesheet (`src/index.css`), React 19 `createRoot` + `Sentry.ErrorBoundary` (`src/main.tsx`), `src/App.tsx`, and components (`StreakHero.tsx`, `StandingsTable.tsx`, `TelemetryPanel.tsx`, `FanReactionStories.tsx`).
- **Phase 4 (`dd57720`)**: Initial 2 Playwright E2E specs (with strict-mode heading locator fix), committed `package-lock.json`, initial CI workflow, `README.md`, and initial `AI_FAILURE_AUDIT.md`.
- **Phase 5 (`491bbda`)**: HW3 local CI run, Lighthouse Accessibility `100/100`, and 6 archived HW3 evidence screenshots (`evidence/01_..`–`06_..`).
- **Phase 6 (`ef57cb8`, `36e1286`, `d0df145`, `f5857dc`, `d35c138`)**: Initial HW3 English engineering documentation suite.

### Phase 7 — HW6 Observability Code Contract (`5fa7b7d`)
- **Task 7.1 — Create `src/lib/observability.ts`**:
  - Exported `TRACE_PROPAGATION_TARGETS: (string | RegExp)[] = ['localhost', /^https:\/\/api\.s3t-lab6\.uit\.edu\.vn/]`.
  - Exported idempotent `initObservability()` calling `Sentry.init()` with `Sentry.browserTracingIntegration()`, `tracesSampleRate: 1.0`, `tracePropagationTargets: TRACE_PROPAGATION_TARGETS`, default `environment: 'production'`, and default `release: 'mandan-fc-tracker@1.0.0'`.
  - Exported `trackCoreWebVitals(metric)` calling `Sentry.setMeasurement(metric.name, metric.value, unit)` (`''` for `CLS`, `'millisecond'` for `LCP`/`INP`).
  - Exported `captureProductionException(error, context)` calling `Sentry.captureException(error, { extra: context })` with a `local_evt_${Date.now()}` fallback ID.
- **Task 7.2 — Create `src/lib/observability.test.ts` (Vitest ESM Fix)**:
  - Authored 3 unit tests covering `TRACE_PROPAGATION_TARGETS` matching/rejection, `trackCoreWebVitals` forwarding (`LCP`, `INP`, `CLS`), and `captureProductionException` Event ID return.
  - Resolved Vitest's `TypeError: Cannot spy on export` on `@sentry/react` v9 non-configurable ESM namespaces by mocking `@sentry/react` at module level via `vi.mock('@sentry/react', ...)` and `vi.mocked(...)` (`AF-11` in `AI_FAILURE_AUDIT.md`).
- **Task 7.3 — Delegate `src/observability/sentryRum.ts`**:
  - Replaced inline `Sentry.init({ ... })` (and removed now-unused local env variables to satisfy `noUnusedLocals` / ESLint — `AF-12`) with `initObservability()`.
  - Replaced inline `Sentry.setMeasurement(...)` with `trackCoreWebVitals({ name, value: reading.value })`.
  - Re-exported `captureProductionException` and `TRACE_PROPAGATION_TARGETS`.
- **Verification**: `npm run typecheck && npm run test:unit` → 0 TS errors, **2 test files, 12 passed (12)**.

### Phase 8 — `TelemetryPanel.tsx` Live Exception & Propagation Targets UI (`50d63c7`)
- **Task 8.1 — Display Propagation Targets**: Rendered `TRACE_PROPAGATION_TARGETS.map(String).join(', ')` inside the `TelemetryPanel` header.
- **Task 8.2 — Add Exception Capture Action & Status Banner**:
  - Imported `AlertTriangle` from `lucide-react` and `captureProductionException`, `TRACE_PROPAGATION_TARGETS` from `../observability/sentryRum`.
  - Added `lastException` state and `handleTestException()` emitting `Simulated matchday API spike error (503 Upstream Timeout)` with `{ route, spikeCount }`.
  - Added `.btn--danger` **Test Sentry Exception** button beside **Simulate Matchday Traffic Spike** and rendered `data-testid="sentry-captured-exception"` (`role="status"`, `aria-live="polite"`) displaying message and Event ID.
- **Verification**: `npm run typecheck && npm run lint` → 0 errors / 0 warnings.

### Phase 9 — CI Workflow Alignment & Extended E2E Streak-Edge Suite (`a8e632f`)
- **Task 9.1 — Standardize `package.json`**: Added `"test": "vitest run"` and updated `"ci:local"` to `npm run typecheck && npm run lint && npm run test && npm run build && npx playwright test`.
- **Task 9.2 — Align `.github/workflows/ci.yml`**: Updated workflow to **`Full-Stack CI Quality Pipeline`** (`on: [push, pull_request]`, job `quality-gate`, `ubuntu-latest`, `timeout-minutes: 15`, Node.js 20, `cache: 'npm'`), running `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, `npx playwright install --with-deps chromium`, and `npx playwright test`.
- **Task 9.3 — Extend `e2e/streak-tracker.spec.ts`**: Added test #3 (`resets losing streak on draw and captures handled exception in Sentry telemetry HUD`) asserting `Record League Draw (1–1)` sets `losing-streak-count` to `0` and `points-to-safety` to `-2 pts`, and clicking `Test Sentry Exception` displays `Sentry Captured Exception`.
- **Verification**: `npm run ci:local` → Exit Code **`0`** (`tsc --noEmit` clean, `eslint .` clean, Vitest **12/12 passed**, `vite build` clean in 8.13s, Playwright **3/3 passed** in 8.2s).

### Phase 10 — 3 Strictly Unique 1-to-1 HW6 Evidence Screenshots (`3176182`)
- **Task 10.1 — Gate 1 (`evidence/hw6_01_fullstack_ci_quality_pipeline.png`)**: Side-by-side capture of real `npm run ci:local` output (Exit Code `0`, 12/12 Vitest, 3/3 Playwright) and `.github/workflows/ci.yml` (`Full-Stack CI Quality Pipeline`, `quality-gate`).
- **Task 10.2 — Gate 2 (`evidence/hw6_02_sentry_error_and_web_vitals_monitoring.png`)**: Live element capture of `TelemetryPanel` on `http://127.0.0.1:4173` displaying `Propagation Targets`, `LCP: 224 ms (GOOD)`, `INP: 176 ms (GOOD)`, `CLS: 0 (GOOD)`, `Sentry Captured Exception` (Event ID `2b782bd9992b44c29eba10fd115c9593`), and 3 tracing spans.
- **Task 10.3 — Gate 3 (`evidence/hw6_03_wcag_lighthouse_and_e2e_streak_edge.png`)**: Composite capture of real Chrome Lighthouse HTML report (**Accessibility: 100/100**, Performance 84, Best Practices 96, SEO 91; 26 passed audits, 0 scored failures, 1 weight-0 advisory `label-content-name-mismatch`), real Playwright E2E output (`3/3 passed`), and `git log --oneline -n 10`.
- **Hygiene**: Temporary preview server stopped cleanly; pre-existing untracked files (`evidence/00_cli_ci_verification_log.txt`, `evidence/EVIDENCE_REPORT.md`) preserved untouched.

### Phase 11 — English Engineering Documentation Refresh (`927188b`, `e21b140`, `a60ba6f`, *this commit*)
- **Task 11.1 — `PROJECT_STRUCTURE.md` (`927188b`)**: Updated overview, tech stack notes, directory tree, `src/lib/` symbol breakdown, CI/observability architecture diagram, and verified HW6 metrics.
- **Task 11.2 — `project-rules.md` (`e21b140`)**: Added HW6 observability Code Contract rules, Vitest ESM mocking rule for `@sentry/react` v9, aligned CI workflow gates, and 3-gate 1-to-1 evidence mapping rules.
- **Task 11.3 — `AI_FAILURE_AUDIT.md` (`a60ba6f`)**: Preserved `AF-01`–`AF-10` with HW6 verification updates and added `AF-11` (Vitest ESM `vi.spyOn` fix), `AF-12` (delegation unused-locals hygiene), and `AF-13` (Lighthouse weight-0 `label-content-name-mismatch` advisory).
- **Task 11.4 — `TASK_DECOMPOSITION.md` (*this commit*)**: Added Phases 7–11, exact commit hashes, and the Homework 6 3-Gate Traceability Matrix.

---

## 3. Requirements Traceability Matrix

### Homework 6 Production Quality Gates
| Gate | Production Quality Gate | Task ID(s) | Key File(s) & Symbol(s) | Unique 1-to-1 Evidence | Commit(s) |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Full-Stack CI Quality Pipeline** (`tsc --noEmit`, `eslint .`, `npm run test`, `vite build`, `npx playwright test`) | Task 9.1, 9.2, 10.1 | `package.json` (`test`, `ci:local`), `.github/workflows/ci.yml` (`Full-Stack CI Quality Pipeline`, `quality-gate`), `package-lock.json` | `evidence/hw6_01_fullstack_ci_quality_pipeline.png` | `a8e632f`, `3176182` |
| **2** | **Real-Time Error & Web Vitals Monitoring** (`browserTracingIntegration()`, `tracePropagationTargets`, `trackCoreWebVitals`, `Sentry.captureException`) | Task 7.1–7.3, 8.1, 8.2, 10.2 | `src/lib/observability.ts`, `src/lib/observability.test.ts`, `src/observability/sentryRum.ts`, `src/components/TelemetryPanel.tsx` | `evidence/hw6_02_sentry_error_and_web_vitals_monitoring.png` | `5fa7b7d`, `50d63c7`, `3176182` |
| **3** | **Production Accessibility & Streak Accuracy** (Lighthouse Accessibility `>= 95` + Playwright E2E streak-edge assertions) | Task 9.3, 10.3 | `src/index.css`, `e2e/streak-tracker.spec.ts` (3 specs), `src/domain/streakEngine.ts` | `evidence/hw6_03_wcag_lighthouse_and_e2e_streak_edge.png` | `a8e632f`, `3176182` |
| **Docs** | **English Engineering Documentation Refresh** | Task 11.1–11.4 | `PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md` | Repository root | `927188b`, `e21b140`, `a60ba6f`, *(this commit)* |

### Inherited `Lab06_HW3` Baseline Traceability
| # | Inherited Requirement | Key File(s) & Archive Evidence | Base Commit(s) |
| :---: | :--- | :--- | :--- |
| 1 | Man Dan FC Crisis & Table Tracker | `src/domain/streakEngine.ts`, `seedData.ts`, `StreakHero.tsx`, `StandingsTable.tsx`, `FanReactionStories.tsx` (`evidence/01_man_dan_fc_dashboard_tracker.png`) | `1ccd9d9`, `d622aa6` |
| 2 | HW3 CI & Test Scaffolding | `vitest.config.ts`, `playwright.config.ts`, `eslint.config.js`, `streakEngine.test.ts` (`evidence/02_ci_pipeline_vitest_eslint_playwright.png`) | `ec91eec`, `1ccd9d9`, `dd57720` |
| 3 | HW3 Sentry RUM & Spike Telemetry | `src/observability/sentryRum.ts`, `src/main.tsx` (`evidence/03_sentry_rum_web_vitals_spike.png`) | `0a482fd`, `d622aa6` |
| 4 | HW3 WCAG 2.2 AA (`100/100`) | `src/index.css`, semantic HTML/ARIA (`evidence/04_lighthouse_wcag_95_plus.png`) | `d622aa6`, `491bbda` |
| 5 | Portfolio README, `.env.example` & Audit | `README.md`, `.env.example`, `AI_FAILURE_AUDIT.md` (`evidence/05_portfolio_readme_and_ai_failure_audit.png`) | `ec91eec`, `dd57720`, `f5857dc` |
| 6 | HW3 Code Contract & Preview Archive | `package.json`, `tsconfig.json` (`evidence/06_code_contract_live_url_and_git_log.png`) | `ec91eec`, `491bbda` |
