# Project Structure — Lab 06 Homework 6 (`24520225_NguyenBaoChinh_Lab06_HW6`)

## 1. Project Overview

Standalone React 19 + TypeScript strict repository for **Lab 06 — Homework 6**, inheriting the **Man Dan FC Streak Tracker, CI/CD & Sentry RUM Observability** foundation from `Lab06_HW3` and completing all three **Homework 6 Production Quality Gates**:

1. **Full-Stack CI Quality Pipeline (`package.json`, `.github/workflows/ci.yml`)**:
   - Runs `Full-Stack CI Quality Pipeline` (job `quality-gate` on `ubuntu-latest`, Node.js 20, npm cache) on every `push` and `pull_request`: `npm ci` → `npm run typecheck` (`tsc --noEmit`) → `npm run lint` (`eslint .`) → `npm run test` (`vitest run`, **12/12 passed**) → `npm run build` (`tsc --noEmit && vite build`) → `npx playwright install --with-deps chromium` → `npx playwright test` (**3/3 passed**).
2. **Real-Time Error & Web Vitals Monitoring (`src/lib/observability.ts`, `src/lib/observability.test.ts`, `src/observability/sentryRum.ts`, `src/components/TelemetryPanel.tsx`)**:
   - Implements the Homework 6 observability Code Contract with `@sentry/react` v9 `Sentry.browserTracingIntegration()`, `tracesSampleRate: 1.0`, `TRACE_PROPAGATION_TARGETS` (`'localhost'` and `/^https:\/\/api\.s3t-lab6\.uit\.edu\.vn/`), `trackCoreWebVitals()` forwarding `LCP`, `INP`, and `CLS` to `Sentry.setMeasurement()`, and `captureProductionException()` calling `Sentry.captureException()` with an Event ID return value.
   - Displays active `Propagation Targets` and a live **Test Sentry Exception** button in `TelemetryPanel.tsx` that renders a `data-testid="sentry-captured-exception"` status banner with the captured Event ID alongside Core Web Vitals cards and recent tracing spans.
3. **Production Accessibility & Streak Accuracy (`src/index.css`, `e2e/streak-tracker.spec.ts`)**:
   - Preserves WCAG 2.2 AA compliance (high-contrast dark palette, `min-height: 44px` interactive targets, `3px` `:focus-visible` outlines, skip link, semantic landmarks, `<table caption>`, reserved card heights holding `CLS` at `0`) — verified at **100/100 Lighthouse Accessibility** (`>= 95` gate; 26 passed audits, 0 scored failures, 1 weight-0 advisory `label-content-name-mismatch`).
   - Runs **3 headless Playwright Chromium E2E tests** covering initial `6`-match losing streak / `-3 pts` delta, escalation to `7` on loss, reset to `0` / `LEVEL` on win, reset to `0` / `-2 pts` on draw, `matchday.traffic.spike` telemetry span, Zod-validated fan reaction story creation, and live `Sentry Captured Exception` HUD rendering.
4. **Inherited Man Dan FC Crisis & Table Tracker (`src/domain/streakEngine.ts`, `src/domain/seedData.ts`, `src/components/StreakHero.tsx`, `src/components/StandingsTable.tsx`, `src/components/FanReactionStories.tsx`)**:
   - Pure domain engine with chronological sorting, `status === 'FT'` and `leagueOnly` filtering, crisis escalation (`STABLE`, `WARNING`, `CRITICAL`, `HISTORIC_COLLAPSE`), 2nd-from-bottom relegation delta math, immutable standings updates, and Zod-validated fan reaction stories with `aria-pressed` applause toggles.

---

## 2. Tech Stack & Installed Versions

**Environment**: Node.js `v24.18.0`, npm `11.16.0`, git `2.56.0`.

### Dependencies (`package.json`)
| Component | Declared / Installed Version | Notes |
| :--- | :--- | :--- |
| Sentry React SDK | `@sentry/react` (`^9.12.0` / `9.47.2`) | `init`, `browserTracingIntegration`, `tracePropagationTargets`, `startSpan`, `setMeasurement`, `addBreadcrumb`, `captureException`, `ErrorBoundary` |
| Icons | `lucide-react` (`^0.487.0` / `0.487.0`) | Accessible decorative UI icons (`aria-hidden="true"`), including `AlertTriangle` for Sentry exception testing |
| UI Runtime | `react` (`^19.1.0` / `19.3.1`) | React 19 UI library with `StrictMode` |
| DOM Renderer | `react-dom` (`^19.1.0` / `19.3.1`) | `createRoot` client mounting |
| Core Web Vitals | `web-vitals` (`^4.2.4` / `4.2.4`) | `onLCP`, `onINP`, `onCLS` real user metrics |
| Schema Validation | `zod` (`^3.24.2` / `3.25.76`) | Strict validation for fan reaction story submissions |

### DevDependencies (`package.json`)
| Component | Declared / Installed Version | Notes |
| :--- | :--- | :--- |
| ESLint Core Rules | `@eslint/js` (`^9.24.0` / `9.39.5`) | Recommended JS base config for ESLint 9 flat config |
| E2E Testing | `@playwright/test` (`^1.51.1` / `1.66.1`) | Headless Chromium end-to-end test runner (3 specs) |
| Node Types | `@types/node` (`^22.14.0` / `22.20.8`) | Node.js type definitions (configs) |
| React Types | `@types/react` (`^19.1.0` / `19.3.4`) | TypeScript types for React 19 |
| React DOM Types | `@types/react-dom` (`^19.1.0` / `19.3.0`) | TypeScript types for React DOM 19 |
| Vite React Plugin | `@vitejs/plugin-react` (`^4.3.4` / `4.7.0`) | JSX transform and React Fast Refresh |
| Linter | `eslint` (`^9.24.0` / `9.39.5`) | Flat-config static analysis (`eslint.config.js`) |
| React Hooks Lint | `eslint-plugin-react-hooks` (`^5.2.0` / `5.2.0`) | Enforces Rules of Hooks & exhaustive deps |
| Globals | `globals` (`^16.0.0` / `16.5.0`) | Browser global identifiers for ESLint |
| TypeScript | `typescript` (`^5.8.2` / `5.9.3`) | Strict static type checking (`tsc --noEmit`) |
| TS ESLint | `typescript-eslint` (`^8.29.0` / `8.77.0`) | TypeScript parser & recommended lint rules |
| Build Tool | `vite` (`^6.2.5` / `6.4.6`) | Dev server (`:5174`), bundler (`dist/`), and preview server (`:4173`) |
| Unit Test Runner | `vitest` (`^3.1.1` / `3.2.7`) | Fast Node-environment unit & regression testing (12 tests across 2 files) |

---

## 3. Actual Directory Tree

```text
24520225_NguyenBaoChinh_Lab06_HW6/
├── .github/
│   └── workflows/
│       └── ci.yml                                            # Full-Stack CI Quality Pipeline (job: quality-gate, Node 20)
├── .env.example                                              # Environment contract (Sentry DSN/env/rate/release, site URL)
├── .gitignore                                                # Ignores node_modules/, dist/, coverage/, playwright-report/, test-results/, .env*, *.log, .DS_Store
├── AI_FAILURE_AUDIT.md                                       # Verified AI/tooling failure audit (AF-01–AF-13) & residual risks
├── PROJECT_STRUCTURE.md                                      # Architecture, tech stack, directory tree, symbols & pipeline map
├── project-rules.md                                          # Mandatory TS strict, observability, CI/CD, WCAG 2.2 AA & Git rules
├── TASK_DECOMPOSITION.md                                     # Phase-by-phase WBS (Phases 0–11) & traceability matrices
├── README.md                                                 # Portfolio overview, Mermaid architecture diagram & quick start
├── eslint.config.js                                          # ESLint 9 flat config (TS + React Hooks, unused-vars _ pattern)
├── index.html                                                # SPA HTML shell (<html lang="en">, meta description, #root)
├── package.json                                              # ESM manifest & npm scripts (incl. `test` and updated `ci:local`)
├── package-lock.json                                         # Locked dependency graph for reproducible `npm ci` runs
├── playwright.config.ts                                      # Headless Chromium config with Vite preview webServer (:4173)
├── tsconfig.json                                             # Strict TS config (ES2022, bundler resolution, noUncheckedIndexedAccess)
├── vite.config.ts                                            # Vite config (React plugin, dev server 127.0.0.1:5174)
├── vitest.config.ts                                          # Scoped unit test config (include src/**/*.test.ts, exclude e2e/**)
├── e2e/
│   └── streak-tracker.spec.ts                                # 3 headless Playwright E2E specs (loss/win, spike/story, draw/Sentry exception)
├── src/
│   ├── vite-env.d.ts                                         # Vite client type reference
│   ├── index.css                                             # WCAG 2.2 AA high-contrast dark theme & zero-CLS reserved card heights
│   ├── main.tsx                                              # React 19 createRoot + initSentryRum() + Sentry.ErrorBoundary
│   ├── App.tsx                                               # Root state controller wiring domain engine, Sentry spans & UI panels
│   ├── lib/
│   │   ├── observability.ts                                  # HW6 Code Contract: TRACE_PROPAGATION_TARGETS, initObservability, trackCoreWebVitals, captureProductionException
│   │   └── observability.test.ts                             # 3 Vitest tests mocking @sentry/react ESM exports
│   ├── domain/
│   │   ├── streakEngine.ts                                   # Pure streak counter, standings sorter, relegation delta & Zod schema
│   │   ├── streakEngine.test.ts                              # 9 Vitest streak-edge, relegation & Zod regression tests
│   │   └── seedData.ts                                       # Initial Man Dan FC match history, 6-club bottom table & 3 fan stories
│   ├── observability/
│   │   └── sentryRum.ts                                      # Telemetry pub/sub hub delegating init & measurements to src/lib/observability.ts
│   └── components/
│       ├── StreakHero.tsx                                    # Crisis status badge, streak/rank/delta KPI boxes & match simulator buttons
│       ├── StandingsTable.tsx                                # Accessible bottom-table standings view highlighting Man Dan FC
│       ├── TelemetryPanel.tsx                                # Propagation targets, LCP/INP/CLS HUD, spike + exception capture buttons & span list
│       └── FanReactionStories.tsx                            # Story cards with applause toggles & Zod-validated submission form
└── evidence/
    ├── hw6_01_fullstack_ci_quality_pipeline.png              # HW6 Gate 1: `npm run ci:local` (Exit 0) + `.github/workflows/ci.yml`
    ├── hw6_02_sentry_error_and_web_vitals_monitoring.png     # HW6 Gate 2: Live TelemetryPanel (targets, LCP/INP/CLS, captured exception ID, spans)
    ├── hw6_03_wcag_lighthouse_and_e2e_streak_edge.png        # HW6 Gate 3: Lighthouse Accessibility 100/100 + Playwright 3/3 + git log
    ├── 01_man_dan_fc_dashboard_tracker.png                   # Inherited HW3 archive: live streak dashboard & fan stories
    ├── 02_ci_pipeline_vitest_eslint_playwright.png           # Inherited HW3 archive: HW3 `ci:local` output
    ├── 03_sentry_rum_web_vitals_spike.png                    # Inherited HW3 archive: HW3 Sentry RUM spike panel
    ├── 04_lighthouse_wcag_95_plus.png                        # Inherited HW3 archive: HW3 Lighthouse Accessibility 100
    ├── 05_portfolio_readme_and_ai_failure_audit.png          # Inherited HW3 archive: README, `.env.example` & HW3 audit
    └── 06_code_contract_live_url_and_git_log.png             # Inherited HW3 archive: preview, configs & HW3 git log
```

Ignored local build/runtime directories not committed to Git: `node_modules/`, `dist/`, and `test-results/`. Pre-existing local scratch reports in `evidence/` (`00_cli_ci_verification_log.txt`, `EVIDENCE_REPORT.md`) remain untracked and untouched.

---

## 4. Detailed File & Symbol Breakdown

### Root Configuration & Documentation
- `package.json`: `"type": "module"` manifest defining `dev` (`vite`), `build` (`tsc --noEmit && vite build`), `preview` (`vite preview --host 127.0.0.1 --port 4173`), `typecheck` (`tsc --noEmit`), `lint` (`eslint .`), `test` (`vitest run`), `test:unit` (`vitest run`), `test:e2e` (`playwright test`), and `ci:local` (`npm run typecheck && npm run lint && npm run test && npm run build && npx playwright test`).
- `tsconfig.json`: Targets `ES2022` with `lib: ["ES2022", "DOM", "DOM.Iterable"]`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `noEmit: true`, `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noUncheckedIndexedAccess: true`, and `noFallthroughCasesInSwitch: true`. Covers `src`, `e2e`, `vite.config.ts`, `vitest.config.ts`, and `playwright.config.ts`.
- `vite.config.ts`: Enables `@vitejs/plugin-react` and binds the dev server to `127.0.0.1:5174`.
- `vitest.config.ts`: Runs unit tests in `node` environment, scoped strictly to `include: ['src/**/*.test.ts']` and `exclude: ['e2e/**', 'node_modules/**']`.
- `playwright.config.ts`: Runs Desktop Chrome tests from `./e2e` against `http://127.0.0.1:4173`, auto-starting `npm run preview` (`reuseExistingServer: !process.env.CI`).
- `eslint.config.js`: ESLint 9 flat config combining `@eslint/js` recommended, `typescript-eslint` recommended, and `eslint-plugin-react-hooks` recommended rules, ignoring `dist`, `node_modules`, `playwright-report`, and `test-results`, with `@typescript-eslint/no-unused-vars` allowing `^_` prefixes.
- `.env.example`: Declares `VITE_SENTRY_DSN`, `VITE_SENTRY_ENVIRONMENT`, `VITE_SENTRY_TRACES_SAMPLE_RATE`, `VITE_APP_RELEASE`, and `VITE_PUBLIC_SITE_URL`.
- `index.html`: Sets `<html lang="en">`, responsive viewport, meta description, page title, and mounts `/src/main.tsx` into `#root`.
- `README.md`: Architecture Mermaid flowchart, target Live Production URL placeholder (`https://man-dan-fc-streak-tracker.vercel.app`), WCAG 2.2 AA badge note, and quick-start commands.
- `AI_FAILURE_AUDIT.md`: Documents 13 concrete AI/tooling defects, runtime anomalies, and residual risks (`AF-01`–`AF-13`), including HW6 Vitest ESM spy mocking (`AF-11`), delegation unused-locals hygiene (`AF-12`), and the Lighthouse weight-0 advisory (`AF-13`).

### CI/CD Workflow (`.github/workflows/`)
- `ci.yml`: Named **`Full-Stack CI Quality Pipeline`**, triggers on `[push, pull_request]`, and runs job `quality-gate` on `ubuntu-latest` (`timeout-minutes: 15`) with Node.js 20 and `cache: 'npm'`: `npm ci` → `npm run typecheck` (`TypeScript Strict Check`) → `npm run lint` (`Linter Check`) → `npm run test` (`Unit & Integration Tests`) → `npm run build` (`Production Build`) → `npx playwright install --with-deps chromium` → `npx playwright test` (`End-to-End Tests`).

### Homework 6 Observability Contract (`src/lib/`)
- `observability.ts`:
  - **`TRACE_PROPAGATION_TARGETS`**: `['localhost', /^https:\/\/api\.s3t-lab6\.uit\.edu\.vn/]` controlling distributed trace header propagation.
  - **`initObservability()`**: Idempotent initializer (`let initialized = false`) reading `VITE_SENTRY_DSN`, `VITE_SENTRY_ENVIRONMENT` (default `'production'`), and `VITE_APP_RELEASE` (default `'mandan-fc-tracker@1.0.0'`), calling `Sentry.init()` with `Sentry.browserTracingIntegration()`, `tracesSampleRate: 1.0`, and `tracePropagationTargets: TRACE_PROPAGATION_TARGETS`.
  - **`trackCoreWebVitals(metric)`**: Accepts `{ name: string; value: number }` and forwards `LCP`/`INP` with unit `'millisecond'` and `CLS` with unit `''` to `Sentry.setMeasurement()`.
  - **`captureProductionException(error, context)`**: Reports handled exceptions via `Sentry.captureException(error, { extra: context })` and returns the Sentry Event ID (falling back to ``local_evt_${Date.now()}`` when Sentry returns an empty ID locally).
- `observability.test.ts`: 3 Vitest tests mocking `@sentry/react` at module level (`vi.mock('@sentry/react', ...)`, `vi.mocked(...)`, `beforeEach(() => vi.clearAllMocks())`) to avoid non-configurable ESM namespace spy errors, asserting:
  1. `TRACE_PROPAGATION_TARGETS` contains `'localhost'`, matches `https://api.s3t-lab6.uit.edu.vn/v2/posts`, and rejects `https://evil.example.com/api`.
  2. `trackCoreWebVitals` forwards `LCP` (`820`, `'millisecond'`), `INP` (`48`, `'millisecond'`), and `CLS` (`0.01`, `''`) to `Sentry.setMeasurement`.
  3. `captureProductionException` invokes `Sentry.captureException` once and returns `'evt_test_123'`.

### Observability Hub (`src/observability/`)
- `sentryRum.ts`:
  - **Types**: `VitalReading` (`LCP | INP | CLS`, `value`, `rating`, `recordedAt`), `RumTraceEvent` (`id`, `spanName`, `op`, `durationMs`, `status`, `timestamp`, `details`).
  - **Functions**: `isSentryDsnConfigured()`, `initSentryRum()` (delegates SDK initialization to `initObservability()`, subscribes `onLCP`, `onINP`, `onCLS` with `{ reportAllChanges: true }`, forwards each reading to `trackCoreWebVitals({ name, value: reading.value })`, `Sentry.addBreadcrumb()`, and subscribers), `recordTracedInteraction()`, `subscribeVitals()`, `subscribeTraces()`, `getInitialTraces()`.
  - **Re-exports**: `captureProductionException` and `TRACE_PROPAGATION_TARGETS` from `../lib/observability`.

### Domain Engine & Tests (`src/domain/`)
- `streakEngine.ts`:
  - **Types**: `MatchStatus` (`'FT' | 'SCHEDULED' | 'POSTPONED'`), `MatchOutcome` (`'W' | 'D' | 'L'`), `MatchRecord`, `ClubStanding`, `StreakMetrics` (`crisisLevel: 'STABLE' | 'WARNING' | 'CRITICAL' | 'HISTORIC_COLLAPSE'`), `RelegationDelta`, `FanReactionInput`, `FanReactionStory`.
  - **Schema**: `FanReactionInputSchema` (Zod object validating `fanName` 2–50 chars, `mood` enum `'furious' | 'heartbroken' | 'hopeful' | 'gallows-humor'`, `headline` 5–110 chars, `commentary` 10–400 chars, `matchTag` 2–40 chars).
  - **Pure Functions**: `deriveOutcome()`, `calculateStreakMetrics()`, `sortLeagueStandings()`, `computeRelegationDelta()`, `applyMatchToStandings()`.
- `seedData.ts`: Exports `INITIAL_MATCHES` (8 fixtures: 1 win, 6 consecutive league losses, 1 `SCHEDULED`), `INITIAL_STANDINGS` (6-club bottom table placing Man Dan FC 5th / 2nd-from-bottom at 14 pts, 3 behind Landmark Albion and 2 above Bottom Town FC), and `INITIAL_STORIES` (3 seeded fan stories).
- `streakEngine.test.ts`: 9 Vitest tests covering empty history, `SCHEDULED`/`POSTPONED` exclusion, out-of-order timestamp sorting, draw reset preserving `longestLosingStreak`, `HISTORIC_COLLAPSE` threshold at 7 losses, `CUP` exclusion vs inclusion, 2nd-from-bottom delta math, immutable standings win update, and Zod rejection of invalid fan input.

### UI, Styling & Entrypoints (`src/`)
- `index.css`: High-contrast dark palette (`--bg: #070d1a`, `--surface: #0f172a`, `--surface-alt: #16233b`, `--text: #f8fafc`, `--muted: #cbd5e1`, `--accent: #38bdf8`, `--danger: #f87171`, `--ok: #34d399`, `--warn: #fbbf24`), `3px` `:focus-visible` outlines, `.skip-link`, `min-height: 44px` `.btn` targets (`.btn--primary`, `.btn--danger`), `.alert-error` banner (`#fee2e2` on `#7f1d1d`), and reserved heights (`min-height: 108px` on `.stat-box`, `min-height: 210px` on `.story-card`) preventing CLS.
- `main.tsx`: Calls `initSentryRum()`, mounts `<StrictMode>` + `<Sentry.ErrorBoundary>` (accessible `role="alert"` fallback) + `<App />` via React 19 `createRoot`.
- `App.tsx`: Manages `matches`, `standings`, `stories`, `applaudedIds`, and `spikeCount`; wraps `handleSimulateMatch` (`mandan.match.record`), `handleResetSeason` (`mandan.season.reset`), `handleAddStory` (`mandan.story.publish`), `handleToggleApplause` (`mandan.story.applaud`), and `handleTrafficSpike` (`matchday.traffic.spike` — 250 streak calculations) in `recordTracedInteraction`.
- `components/StreakHero.tsx`: Crisis status pill (`role="status"`, `aria-live="polite"`), 3 KPI cards (`losing-streak-count`, `relegation-rank`, `points-to-safety`), and 4 live match simulator buttons (`Loss 0–2`, `Draw 1–1`, `Win 2–1`, `Reset Seed`).
- `components/StandingsTable.tsx`: Sorted bottom table inside `.table-wrap` with semantic `<table caption>`, `<th scope="col">`, highlighted Man Dan FC row, and zone pills (`Safe`, `2nd-from-Bottom`, `Bottom`).
- `components/TelemetryPanel.tsx`: Subscribes to `sentryRum.ts`; displays `TRACE_PROPAGATION_TARGETS`, `LCP`/`INP`/`CLS` cards (`vital-lcp`, `vital-inp`, `vital-cls`), **Simulate Matchday Traffic Spike** button, **Test Sentry Exception** button (`AlertTriangle`, `btn btn--danger`, calling `handleTestException()` → `captureProductionException()`), `lastException` status alert (`role="status"`, `aria-live="polite"`, `data-testid="sentry-captured-exception"`) showing message and Event ID, and recent span list (`sentry-trace-list`).
- `components/FanReactionStories.tsx`: Story `<article>` cards with `aria-pressed` applause toggles and a `noValidate` form validating submissions via `FanReactionInputSchema.safeParse()` with a `role="alert"` error banner.

### End-to-End Tests (`e2e/`)
- `streak-tracker.spec.ts`: 3 headless Playwright Chromium specs verifying:
  1. Initial `6`-loss streak & `-3 pts` delta, escalation to `7` on loss, and reset to `0` / `LEVEL` on win.
  2. Firing `matchday.traffic.spike` telemetry span and publishing a Zod-validated story asserted via `getByRole('heading', { name: 'Defensive spacing needs urgent overhaul' })`.
  3. Resetting losing streak to `0` on draw (`Record League Draw (1–1)`) while keeping 2nd-from-bottom delta at `-2 pts`, and triggering `Test Sentry Exception` to render `sentry-captured-exception` containing `Sentry Captured Exception`.

---

## 5. Data Flow, CI Pipeline & Observability Architecture

```text
User Action (Match Button / Story Form / Traffic Spike / Test Sentry Exception)
  │
  ▼
App.tsx / TelemetryPanel.tsx
  ├──► recordTracedInteraction() ──► Sentry.startSpan() + traceHistory
  ├──► captureProductionException() ──► Sentry.captureException() ──► Event ID Alert
  │
  ├──► src/observability/sentryRum.ts ──► src/lib/observability.ts
  │     ├─ initObservability()   (browserTracingIntegration, tracesSampleRate: 1.0, tracePropagationTargets)
  │     └─ trackCoreWebVitals()  (LCP/INP/CLS → Sentry.setMeasurement)
  │
  └──► Pure Domain Engine (src/domain/streakEngine.ts)
        ├─ calculateStreakMetrics()
        ├─ computeRelegationDelta()
        ├─ applyMatchToStandings()
        └─ FanReactionInputSchema.safeParse()
```

### Verified HW6 CI, Lighthouse & Runtime Telemetry Snapshot
- **`npm run ci:local`** (Exit Code `0`, `evidence/hw6_01_fullstack_ci_quality_pipeline.png`):
  - `tsc --noEmit`: 0 errors
  - `eslint .`: 0 errors / 0 warnings
  - `npm run test` (`vitest run`): **2 test files, 12 passed (12)** (`src/lib/observability.test.ts` 3/3 + `src/domain/streakEngine.test.ts` 9/9)
  - `vite build`: `dist/index.html` 0.66 kB, `index-DmiCegh5.css` 3.49 kB, `index-C_Q7Bw8c.js` 439.80 kB (built in 8.13s)
  - `npx playwright test`: **3 passed (8.2s)**
- **Live `TelemetryPanel` Capture** (`evidence/hw6_02_sentry_error_and_web_vitals_monitoring.png`):
  - `Propagation Targets`: `localhost, /^https:\/\/api\.s3t-lab6\.uit\.edu\.vn/`
  - Core Web Vitals: `LCP: 224 ms (GOOD)`, `INP: 176 ms (GOOD)`, `CLS: 0 (GOOD)`
  - Exception Capture: `Sentry Captured Exception: Simulated matchday API spike error (503 Upstream Timeout) — Event ID: 2b782bd9992b44c29eba10fd115c9593`
  - Spans: `matchday.traffic.spike` (`2 ms`), `matchday.traffic.spike` (`3.2 ms`), `mandan.match.record` (`2 ms`)
- **Lighthouse CLI (`http://127.0.0.1:4173`, `evidence/hw6_03_wcag_lighthouse_and_e2e_streak_edge.png`)**:
  - **Accessibility: 100/100** (`>= 95` gate; 26 passed audits, 0 scored failures, 1 weight-0 advisory: `label-content-name-mismatch`)
  - Performance: **84** (`LCP 0.8 s`, `CLS 0`, `TBT 660 ms`), Best Practices: **96**, SEO: **91**
