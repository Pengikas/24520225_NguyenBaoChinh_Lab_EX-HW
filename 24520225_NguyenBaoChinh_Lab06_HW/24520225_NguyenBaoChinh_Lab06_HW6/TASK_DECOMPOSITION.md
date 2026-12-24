# Task Decomposition — Lab 06 Homework 3 (`24520225_NguyenBaoChinh_Lab06_HW3`)

Detailed Work Breakdown Structure (WBS) for **Man Dan FC Streak Tracker, CI/CD & Sentry RUM Observability**, tracing project initialization, domain logic, telemetry instrumentation, WCAG 2.2 AA UI, automated CI/CD, evidence capture, and engineering documentation to exact local Git commits on `main`.

---

## 1. Phase Overview

| Phase | Scope | Git Commit(s) | Status |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Initialize isolated React 19 + TS strict project, ESLint 9, Vitest, Playwright, and `.env.example` | `ec91eec` | Done |
| **Phase 1** | Implement Man Dan FC streak engine, relegation delta calculator, seed data, and 9 Vitest edge regression tests | `1ccd9d9` | Done |
| **Phase 2** | Instrument `@sentry/react` v9 `browserTracingIntegration()` and `web-vitals` v4 (`LCP`, `INP`, `CLS`) | `0a482fd` | Done |
| **Phase 3** | Build WCAG 2.2 AA dashboard UI (`StreakHero`, `StandingsTable`, `FanReactionStories`, `TelemetryPanel`) & zero-CLS CSS | `d622aa6` | Done |
| **Phase 4** | Add Playwright E2E suite (strict-mode locator fix), `.github/workflows/ci.yml`, `package-lock.json`, `README.md`, and `AI_FAILURE_AUDIT.md` | `dd57720` | Done |
| **Phase 5** | Run `npm run ci:local`, Lighthouse CLI audit (**Accessibility 100**), and capture 6 strictly unique 1-to-1 evidence PNGs | `491bbda` | Done |
| **Phase 6** | Author English engineering documentation (`PROJECT_STRUCTURE.md`, `project-rules.md`, expanded `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md`) | `ef57cb8`, `36e1286`, `d0df145`, `f5857dc`, *(this commit)* | Done |

---

## 2. Detailed Task Breakdown

### Phase 0 — Repository Setup & Tooling Configuration (`ec91eec`)
- **Task 0.1 — Isolated Repo & Scaffolding**: Initialized an isolated `git init -b main` repository inside `24520225_NguyenBaoChinh_Lab06_HW3` and created `.github/workflows`, `src/{domain,observability,components}`, `e2e`, and `evidence`.
- **Task 0.2 — Hygiene & Environment Contract**: Created `.gitignore` (`node_modules/`, `dist/`, `coverage/`, `playwright-report/`, `test-results/`, `.env`, `.env.local`, `*.log`, `.DS_Store`) and `.env.example` (`VITE_SENTRY_DSN`, `VITE_SENTRY_ENVIRONMENT`, `VITE_SENTRY_TRACES_SAMPLE_RATE`, `VITE_APP_RELEASE`, `VITE_PUBLIC_SITE_URL`).
- **Task 0.3 — Build, Lint & Test Configs**: Created ESM `package.json` (`dev`, `build`, `preview`, `typecheck`, `lint`, `test:unit`, `test:e2e`, `ci:local`), strict `tsconfig.json` (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`, `noFallthroughCasesInSwitch`), `vite.config.ts` (`127.0.0.1:5174`), `vitest.config.ts` (`include: ['src/**/*.test.ts']`, `exclude: ['e2e/**', 'node_modules/**']`), `playwright.config.ts` (`127.0.0.1:4173` preview `webServer`), `eslint.config.js` (ESLint 9 flat config + `eslint-plugin-react-hooks`), `index.html`, and `src/vite-env.d.ts`.

### Phase 1 — Domain Streak Engine & Vitest Edge Regression Suite (`1ccd9d9`)
- **Task 1.1 — Pure Domain Engine (`src/domain/streakEngine.ts`)**: Implemented `deriveOutcome()`, `calculateStreakMetrics()` (filters `status === 'FT'` and optional `leagueOnly`, sorts by `Date.parse(playedAt)`, classifies `crisisLevel`), `sortLeagueStandings()`, `computeRelegationDelta()` (2nd-from-bottom check, `pointsToSafety`, `goalDiffToSafety`, `pointsAboveBottom`), immutable `applyMatchToStandings()`, and Zod schema `FanReactionInputSchema`.
- **Task 1.2 — Season Seed Data (`src/domain/seedData.ts`)**: Defined `INITIAL_MATCHES` (1 win, 6 consecutive league losses, 1 `SCHEDULED`), `INITIAL_STANDINGS` (6-club bottom table placing Man Dan FC 5th / 2nd-from-bottom at 14 pts, 3 pts behind safety, 2 pts above bottom), and `INITIAL_STORIES` (3 fan stories).
- **Task 1.3 — Regression Tests (`src/domain/streakEngine.test.ts`)**: Authored 9 Vitest tests covering empty history, `SCHEDULED`/`POSTPONED` exclusion, unsorted dates, draw reset preserving `longestLosingStreak`, `HISTORIC_COLLAPSE` at 7 losses, `CUP` exclusion vs inclusion, 2nd-from-bottom delta math, immutable win update, and Zod validation rejection.

### Phase 2 — Sentry RUM & Core Web Vitals Observability (`0a482fd`)
- **Task 2.1 — Telemetry Hub (`src/observability/sentryRum.ts`)**:
  - Instrumented `@sentry/react` v9 `Sentry.init()` with `Sentry.browserTracingIntegration()`, `environment`, `release`, and `tracesSampleRate`.
  - Subscribed `web-vitals` v4 `onLCP`, `onINP`, and `onCLS` (`reportAllChanges: true`) forwarding metrics to `Sentry.setMeasurement()`, `Sentry.addBreadcrumb()`, and UI listeners.
  - Added `recordTracedInteraction()` wrapping actions in `Sentry.startSpan()` with wall-clock `durationMs`, bounded `traceHistory` (max 20), and pub/sub helpers (`subscribeVitals`, `subscribeTraces`, `getInitialTraces`, `isSentryDsnConfigured`).

### Phase 3 — WCAG 2.2 AA UI & Dashboard Components (`d622aa6`)
- **Task 3.1 — Accessible Stylesheet (`src/index.css`)**: Implemented high-contrast dark palette (`#cbd5e1` muted foreground on `#0f172a` / `#16233b`), `3px` `:focus-visible` outlines, `.skip-link`, `min-height: 44px` `.btn` targets, and reserved heights (`min-height: 108px` `.stat-box`, `min-height: 210px` `.story-card`) preventing CLS.
- **Task 3.2 — Feature Components (`src/components/`)**:
  - `StreakHero.tsx`: Crisis status pill (`role="status"`, `aria-live="polite"`), 3 KPI boxes, and 4 live match simulator buttons.
  - `StandingsTable.tsx`: Scrollable relegation table with `<table caption>`, `<th scope="col">`, highlighted Man Dan FC row, and zone pills.
  - `TelemetryPanel.tsx`: Live `LCP`, `INP`, `CLS` cards, **Simulate Matchday Traffic Spike** button, and Sentry span list (`sentry-trace-list`).
  - `FanReactionStories.tsx`: Story `<article>` cards with `aria-pressed` applause toggles and `noValidate` Zod-validated submission form (`role="alert"` errors).
- **Task 3.3 — App State & Error Boundary (`src/App.tsx`, `src/main.tsx`)**: Connected domain engine, immutable state updates, and `recordTracedInteraction()` spans (`mandan.match.record`, `mandan.season.reset`, `mandan.story.publish`, `mandan.story.applaud`, `matchday.traffic.spike`), mounted under React 19 `createRoot`, `<StrictMode>`, and `<Sentry.ErrorBoundary>`.

### Phase 4 — Playwright E2E, GitHub Actions CI & Portfolio Docs (`dd57720`)
- **Task 4.1 — Headless Playwright E2E (`e2e/streak-tracker.spec.ts`)**: Added 2 Chromium E2E tests covering live streak escalation/reset + relegation delta and `matchday.traffic.spike` telemetry span + Zod-validated story publication.
- **Task 4.2 — Strict-Mode Locator Fix & Lockfile**: Resolved Playwright strict-mode collision where `getByText('Defensive spacing needs urgent overhaul')` matched both the Sentry trace span and the `<h3>` story heading by switching to `page.getByRole('heading', { name: 'Defensive spacing needs urgent overhaul' })`. Tracked `package-lock.json` so `npm ci` runs reproducibly in CI.
- **Task 4.3 — GitHub Actions CI (`.github/workflows/ci.yml`)**: Configured `quality-and-e2e` job on `push`/`pull_request` to `main` (Node 22 + npm cache): `npm ci` → `typecheck` → `lint` → `test:unit` → `build` → `npx playwright install --with-deps chromium` → `test:e2e`.
- **Task 4.4 — Portfolio README & Failure Audit (`README.md`, `AI_FAILURE_AUDIT.md`)**: Documented Mermaid architecture flowchart, quick start, target Live Production URL placeholder, and 5 verified AI/tooling failure audit entries (15% rubric weight).

### Phase 5 — Local CI Execution, Lighthouse Audit & 6 Unique Evidence Screenshots (`491bbda`)
- **Task 5.1 — Full Local CI Verification (`npm run ci:local`)**: Verified exit code `0` across all 5 gates (`tsc --noEmit`: 0 errors, `eslint .`: 0 warnings, `vitest run`: `9/9` passed, `vite build`: clean `dist/`, `playwright test`: `2/2` passed).
- **Task 5.2 — Real Lighthouse WCAG 2.2 AA Audit**: Executed Lighthouse CLI against `http://127.0.0.1:4173` confirming **Accessibility 100/100**, Best Practices 96/100, SEO 91/100, Performance 66/100 (`FCP 0.8s`, `LCP 0.8s`, `CLS 0`).
- **Task 5.3 — 6 Strictly Unique 1-to-1 Evidence Screenshots (`evidence/`)**:
  - `01_man_dan_fc_dashboard_tracker.png` — Live streak `7` (`HISTORIC COLLAPSE`), 2nd-from-bottom table (`-3 pts` to safety), and fan reaction stories.
  - `02_ci_pipeline_vitest_eslint_playwright.png` — Real `npm run ci:local` output alongside `.github/workflows/ci.yml`.
  - `03_sentry_rum_web_vitals_spike.png` — Real Chromium Web Vitals (`LCP: 244 ms GOOD`, `INP: 520 ms POOR` under spike burst, `CLS: 0 GOOD`) + `matchday.traffic.spike` spans.
  - `04_lighthouse_wcag_95_plus.png` — Real Lighthouse report displaying **Accessibility 100**.
  - `05_portfolio_readme_and_ai_failure_audit.png` — `README.md`, `.env.example`, and all 5 `AI_FAILURE_AUDIT.md` entries.
  - `06_code_contract_live_url_and_git_log.png` — Production `dist/` preview, `package.json`, `tsconfig.json`, and `git log --oneline`.

### Phase 6 — Engineering Documentation (`ef57cb8`, `36e1286`, `d0df145`, `f5857dc`, *this commit*)
- **Task 6.1 — `PROJECT_STRUCTURE.md` (`ef57cb8`)**: Documented architecture, exact declared/installed dependency versions, directory tree, file/symbol breakdown, and data/CI flow.
- **Task 6.2 — `project-rules.md` (`36e1286`)**: Codified mandatory TS strict, domain purity/Zod, Sentry RUM v9, WCAG 2.2 AA/zero-CLS, CI/CD testing, and Git hygiene rules.
- **Task 6.3 — `TASK_DECOMPOSITION.md` (`d0df145`, updated in *this commit*)**: Recorded phase-by-phase WBS and full requirements traceability matrix tied to exact local commit hashes and evidence files.
- **Task 6.4 — `AI_FAILURE_AUDIT.md` (`dd57720`, expanded in `f5857dc`)**: Expanded into full summary matrix (`AF-01`–`AF-10`) documenting observed HW3 fixes (Playwright strict-mode collision, `package-lock.json`, nested git isolation), all 5 core domain/Sentry/Vitest/CLS/WCAG mitigations, observed `INP`/`Performance` telemetry anomalies, and residual production hardening risks.

---

## 3. Requirements Traceability Matrix

| # | Homework 3 Requirement | Task ID | Key File(s) & Symbol(s) | Unique 1-to-1 Evidence | Commit(s) |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | Man Dan FC Crisis & Table Tracker (losing-streak counter, 2nd-from-bottom delta, fan reaction stories) | Task 1.1, 1.2, 3.2, 3.3 | `src/domain/streakEngine.ts` (`calculateStreakMetrics`, `computeRelegationDelta`, `applyMatchToStandings`, `FanReactionInputSchema`), `src/domain/seedData.ts`, `StreakHero.tsx`, `StandingsTable.tsx`, `FanReactionStories.tsx` | `evidence/01_man_dan_fc_dashboard_tracker.png` | `1ccd9d9`, `d622aa6` |
| 2 | GitHub Actions CI (`tsc --noEmit`, ESLint, Vitest streak-edge tests, headless Playwright E2E) | Task 0.3, 1.3, 4.1, 4.2, 4.3, 5.1 | `.github/workflows/ci.yml`, `vitest.config.ts`, `playwright.config.ts`, `eslint.config.js`, `src/domain/streakEngine.test.ts`, `e2e/streak-tracker.spec.ts`, `package-lock.json` | `evidence/02_ci_pipeline_vitest_eslint_playwright.png` | `ec91eec`, `1ccd9d9`, `dd57720` |
| 3 | Telemetry & Sentry RUM (`@sentry/react`, `browserTracingIntegration()`, `LCP`/`INP`/`CLS` under traffic spikes) | Task 2.1, 3.2, 3.3 | `src/observability/sentryRum.ts` (`initSentryRum`, `recordTracedInteraction`, `Sentry.browserTracingIntegration`), `src/components/TelemetryPanel.tsx`, `src/main.tsx` (`Sentry.ErrorBoundary`) | `evidence/03_sentry_rum_web_vitals_spike.png` | `0a482fd`, `d622aa6` |
| 4 | WCAG 2.2 AA (Lighthouse Accessibility >= 95) | Task 3.1, 3.2, 5.2 | `src/index.css` (high contrast, `min-height: 44px`, `:focus-visible`, zero-CLS boxes), semantic HTML/ARIA across components | `evidence/04_lighthouse_wcag_95_plus.png` | `d622aa6`, `491bbda` |
| 5 | Hiring Portfolio & Production Delivery (`README.md`, `.env.example`, `AI_FAILURE_AUDIT.md` 15%) | Task 0.2, 4.4, 6.4 | `README.md`, `.env.example`, `AI_FAILURE_AUDIT.md` | `evidence/05_portfolio_readme_and_ai_failure_audit.png` | `ec91eec`, `dd57720`, `f5857dc` |
| 6 | Code Contract (Part 2, Slide 32) & Local Git History | Task 0.3, 5.3 | `package.json`, `tsconfig.json`, `git log --oneline`, production preview (`http://127.0.0.1:4173`) | `evidence/06_code_contract_live_url_and_git_log.png` | `ec91eec`, `491bbda` |
| 7 | Engineering Documentation (`PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md`) | Task 6.1–6.4 | Root markdown docs | Repository root | `ef57cb8`, `36e1286`, `d0df145`, `f5857dc`, *(this commit)* |
