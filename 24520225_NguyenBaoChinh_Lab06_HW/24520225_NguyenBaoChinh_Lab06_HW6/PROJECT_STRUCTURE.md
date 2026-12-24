# Project Structure — Lab 06 Homework 3 (`24520225_NguyenBaoChinh_Lab06_HW3`)

## 1. Project Overview

Standalone React 19 + TypeScript strict repository for **Lab 06 — Homework 3: Man Dan FC Streak Tracker, CI/CD & Sentry RUM Observability**, implementing:
1. **Man Dan FC Crisis & Table Tracker (`src/domain/streakEngine.ts`, `src/components/StreakHero.tsx`, `src/components/StandingsTable.tsx`, `src/components/FanReactionStories.tsx`)**:
   - Real-time consecutive losing-streak counter (`calculateStreakMetrics`) with chronological sorting, `status === 'FT'` and `leagueOnly` filtering, and crisis escalation (`STABLE`, `WARNING`, `CRITICAL`, `HISTORIC_COLLAPSE`).
   - 2nd-from-bottom standings delta calculator (`computeRelegationDelta`) computing rank, points to safety, goal-difference gap, and buffer above the bottom club, plus immutable match result updates (`applyMatchToStandings`).
   - Post-match fan reaction stories feed with strict Zod input validation (`FanReactionInputSchema`), accessible mood/tag badges, and stateful applause toggles (`aria-pressed`).
2. **Automated Quality & CI/CD Pipeline (`.github/workflows/ci.yml`, `src/domain/streakEngine.test.ts`, `e2e/streak-tracker.spec.ts`)**:
   - Runs TypeScript strict checking (`tsc --noEmit`), ESLint 9 (`eslint .`), Vitest streak-edge regression tests (`9/9` passed), production Vite build (`dist/`), and headless Playwright Chromium E2E tests (`2/2` passed) on every push and pull request to `main`.
3. **Sentry RUM & Core Web Vitals Observability (`src/observability/sentryRum.ts`, `src/components/TelemetryPanel.tsx`)**:
   - Instruments `@sentry/react` v9 with `Sentry.browserTracingIntegration()`, `Sentry.startSpan()`, `Sentry.setMeasurement()`, `Sentry.addBreadcrumb()`, and `Sentry.ErrorBoundary`, paired with `web-vitals` v4 (`onLCP`, `onINP`, `onCLS` with `reportAllChanges: true`).
   - Includes a **Simulate Matchday Traffic Spike** button emitting `matchday.traffic.spike` spans and live Core Web Vitals cards while degrading gracefully to local telemetry when `VITE_SENTRY_DSN` is unset.
4. **WCAG 2.2 AA Compliance & Portfolio Delivery (`src/index.css`, `README.md`, `.env.example`, `AI_FAILURE_AUDIT.md`)**:
   - High-contrast dark palette, `min-height: 44px` interactive targets, `3px` `:focus-visible` outlines, skip link, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<table caption>`), and reserved card heights holding `CLS` at `0` — verified at **100/100 Lighthouse Accessibility**.

---

## 2. Tech Stack & Installed Versions

**Environment**: Node.js `v24.18.0`, npm `11.16.0`, git `2.56.0`.

### Dependencies (`package.json`)
| Component | Declared / Installed Version | Notes |
| :--- | :--- | :--- |
| Sentry React SDK | `@sentry/react` (`^9.12.0` / `9.47.2`) | `init`, `browserTracingIntegration`, `startSpan`, `setMeasurement`, `addBreadcrumb`, `ErrorBoundary` |
| Icons | `lucide-react` (`^0.487.0` / `0.487.0`) | Accessible decorative UI icons (`aria-hidden="true"`) |
| UI Runtime | `react` (`^19.1.0` / `19.3.1`) | React 19 UI library with `StrictMode` |
| DOM Renderer | `react-dom` (`^19.1.0` / `19.3.1`) | `createRoot` client mounting |
| Core Web Vitals | `web-vitals` (`^4.2.4` / `4.2.4`) | `onLCP`, `onINP`, `onCLS` real user metrics |
| Schema Validation | `zod` (`^3.24.2` / `3.25.76`) | Strict validation for fan reaction story submissions |

### DevDependencies (`package.json`)
| Component | Declared / Installed Version | Notes |
| :--- | :--- | :--- |
| ESLint Core Rules | `@eslint/js` (`^9.24.0` / `9.39.5`) | Recommended JS base config for ESLint 9 flat config |
| E2E Testing | `@playwright/test` (`^1.51.1` / `1.66.1`) | Headless Chromium end-to-end test runner |
| Node Types | `@types/node` (`^22.14.0` / `22.20.8`) | Node.js type definitions (configs) |
| React Types | `@types/react` (`^19.1.0` / `19.3.4`) | TypeScript types for React 19 |
| React DOM Types | `@types/react-dom` (`^19.1.0` / `19.3.0`) | TypeScript types for React DOM 19 |
| Vite React Plugin | `@vitejs/plugin-react` (`^4.3.4` / `4.7.0`) | JSX transform and React Fast Refresh |
| Linter | `eslint` (`^9.24.0` / `9.39.5`) | Flat-config static analysis (`eslint.config.js`) |
| React Hooks Lint | `eslint-plugin-react-hooks` (`^5.2.0` / `5.2.0`) | Enforces Rules of Hooks & exhaustive deps |
| Globals | `globals` (`^16.0.0` / `16.5.0`) | Browser global identifiers for ESLint |
| TypeScript | `typescript` (`^5.8.2` / `5.9.3`) | Strict static type checking (`tsc --noEmit`) |
| TS ESLint | `typescript-eslint` (`^8.29.0` / `8.77.0`) | TypeScript parser & recommended lint rules |
| Build Tool | `vite` (`^6.2.5` / `6.4.6`) | Dev server (`:5174`), bundler, and preview server (`:4173`) |
| Unit Test Runner | `vitest` (`^3.1.1` / `3.2.7`) | Fast Node-environment unit & regression testing |

---

## 3. Actual Directory Tree

```text
24520225_NguyenBaoChinh_Lab06_HW3/
├── .github/
│   └── workflows/
│       └── ci.yml                                       # GitHub Actions CI: typecheck, lint, test:unit, build, test:e2e
├── .env.example                                         # Environment contract (Sentry DSN/env/rate/release, site URL)
├── .gitignore                                           # Ignores node_modules/, dist/, coverage/, playwright-report/, test-results/, .env*, *.log, .DS_Store
├── AI_FAILURE_AUDIT.md                                  # Audit of 5 AI/tooling failure modes and regression guards (15% weight)
├── PROJECT_STRUCTURE.md                                 # Architecture, tech stack, directory tree, symbols & pipeline map
├── project-rules.md                                     # Mandatory TS strict, Sentry RUM, CI/CD, WCAG 2.2 AA & Git rules
├── TASK_DECOMPOSITION.md                                # Phase-by-phase WBS & requirements traceability matrix
├── README.md                                            # Portfolio overview, Mermaid architecture diagram, quick start & target URL
├── eslint.config.js                                     # ESLint 9 flat config (TS + React Hooks, unused-vars _ pattern)
├── index.html                                           # SPA HTML shell (<html lang="en">, meta description, #root)
├── package.json                                         # ESM manifest & npm scripts (dev, build, preview, typecheck, lint, test:*, ci:local)
├── package-lock.json                                    # Locked dependency graph for reproducible `npm ci` runs
├── playwright.config.ts                                 # Headless Chromium config with Vite preview webServer (:4173)
├── tsconfig.json                                        # Strict TS config (ES2022, bundler resolution, noUncheckedIndexedAccess)
├── vite.config.ts                                       # Vite config (React plugin, dev server 127.0.0.1:5174)
├── vitest.config.ts                                     # Scoped unit test config (include src/**/*.test.ts, exclude e2e/**)
├── e2e/
│   └── streak-tracker.spec.ts                           # 2 headless Playwright E2E specs (live streak/table & RUM spike/story)
├── src/
│   ├── vite-env.d.ts                                    # Vite client type reference
│   ├── index.css                                        # WCAG 2.2 AA high-contrast dark theme & zero-CLS reserved card heights
│   ├── main.tsx                                         # React 19 createRoot + initSentryRum() + Sentry.ErrorBoundary
│   ├── App.tsx                                          # Root state controller wiring domain engine, Sentry spans & UI panels
│   ├── domain/
│   │   ├── streakEngine.ts                              # Pure streak counter, standings sorter, relegation delta & Zod schema
│   │   ├── streakEngine.test.ts                         # Vitest suite covering 9 streak-edge, relegation & Zod regression tests
│   │   └── seedData.ts                                  # Initial Man Dan FC match history, 6-club bottom table & 3 fan stories
│   ├── observability/
│   │   └── sentryRum.ts                                 # @sentry/react v9 browserTracingIntegration + web-vitals v4 hub
│   └── components/
│       ├── StreakHero.tsx                               # Crisis status badge, streak/rank/delta KPI boxes & match simulator buttons
│       ├── StandingsTable.tsx                           # Accessible bottom-table standings view highlighting Man Dan FC
│       ├── TelemetryPanel.tsx                           # Core Web Vitals HUD (LCP/INP/CLS), spike button & Sentry span list
│       └── FanReactionStories.tsx                       # Story cards with applause toggles & Zod-validated submission form
└── evidence/
    ├── 01_man_dan_fc_dashboard_tracker.png              # Live streak 7 (HISTORIC COLLAPSE), 2nd-from-bottom table & fan stories
    ├── 02_ci_pipeline_vitest_eslint_playwright.png      # Real `npm run ci:local` output + `.github/workflows/ci.yml`
    ├── 03_sentry_rum_web_vitals_spike.png               # Sentry RUM panel with LCP/INP/CLS & `matchday.traffic.spike` spans
    ├── 04_lighthouse_wcag_95_plus.png                   # Real Lighthouse report (Accessibility 100, BP 96, SEO 91, CLS 0)
    ├── 05_portfolio_readme_and_ai_failure_audit.png     # `README.md`, `.env.example` & all 5 `AI_FAILURE_AUDIT.md` entries
    └── 06_code_contract_live_url_and_git_log.png        # Production preview, `package.json`, `tsconfig.json` & git log
```

Ignored local build/runtime directories not committed to Git: `node_modules/`, `dist/`, and `test-results/`.

---

## 4. Detailed File & Symbol Breakdown

### Root Configuration & Documentation
- `package.json`: `"type": "module"` manifest defining `dev` (`vite`), `build` (`tsc --noEmit && vite build`), `preview` (`vite preview --host 127.0.0.1 --port 4173`), `typecheck` (`tsc --noEmit`), `lint` (`eslint .`), `test:unit` (`vitest run`), `test:e2e` (`playwright test`), and `ci:local` (chains all 5 quality gates).
- `tsconfig.json`: Targets `ES2022` with `lib: ["ES2022", "DOM", "DOM.Iterable"]`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `noEmit: true`, `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noUncheckedIndexedAccess: true`, and `noFallthroughCasesInSwitch: true`. Covers `src`, `e2e`, `vite.config.ts`, `vitest.config.ts`, and `playwright.config.ts`.
- `vite.config.ts`: Enables `@vitejs/plugin-react` and binds the dev server to `127.0.0.1:5174`.
- `vitest.config.ts`: Runs unit tests in `node` environment, scoped strictly to `include: ['src/**/*.test.ts']` and `exclude: ['e2e/**', 'node_modules/**']`.
- `playwright.config.ts`: Runs Desktop Chrome tests from `./e2e` against `http://127.0.0.1:4173`, auto-starting `npm run preview` (`reuseExistingServer: !process.env.CI`).
- `eslint.config.js`: ESLint 9 flat config combining `@eslint/js` recommended, `typescript-eslint` recommended, and `eslint-plugin-react-hooks` recommended rules, ignoring `dist`, `node_modules`, `playwright-report`, and `test-results`, with `@typescript-eslint/no-unused-vars` allowing `^_` prefixes.
- `.env.example`: Declares `VITE_SENTRY_DSN`, `VITE_SENTRY_ENVIRONMENT`, `VITE_SENTRY_TRACES_SAMPLE_RATE`, `VITE_APP_RELEASE`, and `VITE_PUBLIC_SITE_URL`.
- `index.html`: Sets `<html lang="en">`, responsive viewport, meta description, page title, and mounts `/src/main.tsx` into `#root`.
- `README.md`: Architecture Mermaid flowchart, target Live Production URL placeholder (`https://man-dan-fc-streak-tracker.vercel.app`), WCAG 2.2 AA badge note, and quick-start commands.
- `AI_FAILURE_AUDIT.md`: Documents 5 concrete AI/tooling defects (unsorted/postponed streak bugs, Sentry v7 API hallucination, Vitest/Playwright glob collision, CLS spikes, and WCAG contrast/target-size issues) with root causes, verified fixes, and regression guards.

### CI/CD Workflow (`.github/workflows/`)
- `ci.yml`: Triggers on `push` and `pull_request` to `main`, running job `quality-and-e2e` on `ubuntu-latest` (`timeout-minutes: 15`) with Node.js 22 and npm caching: `npm ci` → `npm run typecheck` → `npm run lint` → `npm run test:unit` → `npm run build` → `npx playwright install --with-deps chromium` → `npm run test:e2e`.

### Domain Engine & Tests (`src/domain/`)
- `streakEngine.ts`:
  - **Types**: `MatchStatus` (`'FT' | 'SCHEDULED' | 'POSTPONED'`), `MatchOutcome` (`'W' | 'D' | 'L'`), `MatchRecord`, `ClubStanding`, `StreakMetrics` (`crisisLevel: 'STABLE' | 'WARNING' | 'CRITICAL' | 'HISTORIC_COLLAPSE'`), `RelegationDelta`, `FanReactionInput`, `FanReactionStory`.
  - **Schema**: `FanReactionInputSchema` (Zod object validating `fanName` 2–50 chars, `mood` enum `'furious' | 'heartbroken' | 'hopeful' | 'gallows-humor'`, `headline` 5–110 chars, `commentary` 10–400 chars, `matchTag` 2–40 chars).
  - **Pure Functions**:
    - `deriveOutcome(goalsFor, goalsAgainst)`: Maps scores to `'W' | 'D' | 'L'`.
    - `calculateStreakMetrics(matches, options)`: Filters to `status === 'FT'` (and `competition === 'LEAGUE'` when `leagueOnly` is true), sorts chronologically by `Date.parse(playedAt)`, computes `currentLosingStreak`, `longestLosingStreak`, `totalFinishedMatches`, `lastResult`, and `crisisLevel` (`>= 7` `HISTORIC_COLLAPSE`, `>= 5` `CRITICAL`, `>= 3` `WARNING`, else `STABLE`).
    - `sortLeagueStandings(standings)`: Sorts immutably by `points`, goal difference, `goalsFor`, then alphabetical `name`.
    - `computeRelegationDelta(standings, clubId, relegationSlots)`: Computes rank, `isSecondFromBottom`, `inRelegationZone`, `pointsToSafety`, `goalDiffToSafety`, and `pointsAboveBottom`.
    - `applyMatchToStandings(standings, clubId, goalsFor, goalsAgainst)`: Returns an updated standings array immutably after applying a single finished match.
- `seedData.ts`: Exports `INITIAL_MATCHES` (8 fixtures: 1 win, 6 consecutive league losses, 1 `SCHEDULED`), `INITIAL_STANDINGS` (6-club bottom table placing Man Dan FC 5th / 2nd-from-bottom at 14 pts, 3 behind Landmark Albion and 2 above Bottom Town FC), and `INITIAL_STORIES` (3 seeded fan stories).
- `streakEngine.test.ts`: 9 Vitest tests covering empty history, `SCHEDULED`/`POSTPONED` exclusion, out-of-order timestamp sorting, draw reset preserving `longestLosingStreak`, `HISTORIC_COLLAPSE` threshold at 7 losses, `CUP` exclusion vs inclusion, 2nd-from-bottom delta math, immutable standings win update, and Zod rejection of invalid fan input.

### Observability (`src/observability/`)
- `sentryRum.ts`:
  - **Types**: `VitalReading` (`LCP | INP | CLS`, `value`, `rating`, `recordedAt`), `RumTraceEvent` (`id`, `spanName`, `op`, `durationMs`, `status`, `timestamp`, `details`).
  - **Exported Functions**:
    - `isSentryDsnConfigured()`: Checks whether `import.meta.env.VITE_SENTRY_DSN` is non-empty.
    - `initSentryRum()`: Idempotent initialization calling `Sentry.init()` with `Sentry.browserTracingIntegration()`, `environment`, `release`, and `tracesSampleRate`; attaches `onLCP`, `onINP`, and `onCLS` (`reportAllChanges: true`) forwarding metrics to `Sentry.setMeasurement()`, `Sentry.addBreadcrumb()`, and UI listeners.
    - `recordTracedInteraction(spanName, op, details, fn)`: Wraps interactive actions in `Sentry.startSpan()`, records wall-clock `durationMs` via `performance.now()`, marks spans `degraded` if `> 200 ms`, retains up to 20 events in `traceHistory`, and notifies subscribers.
    - `subscribeVitals(listener)`, `subscribeTraces(listener)`, `getInitialTraces()`: Lightweight pub/sub bridge consumed by `TelemetryPanel.tsx`.

### UI, Styling & Entrypoints (`src/`)
- `index.css`: CSS custom properties for high-contrast dark mode (`--bg: #070d1a`, `--surface: #0f172a`, `--surface-alt: #16233b`, `--text: #f8fafc`, `--muted: #cbd5e1`, `--accent: #38bdf8`, `--danger: #f87171`, `--ok: #34d399`, `--warn: #fbbf24`), `3px` `:focus-visible` outlines, `.skip-link`, `min-height: 44px` on `.btn`, and reserved heights (`min-height: 108px` on `.stat-box`, `min-height: 210px` on `.story-card`) preventing CLS.
- `main.tsx`: Calls `initSentryRum()`, mounts `<StrictMode>` + `<Sentry.ErrorBoundary>` (with accessible `role="alert"` fallback) + `<App />` via React 19 `createRoot`.
- `App.tsx`: Manages `matches`, `standings`, `stories`, `applaudedIds`, and `spikeCount` state; memoizes `metrics` and `delta`; wraps `handleSimulateMatch` (`mandan.match.record`), `handleResetSeason` (`mandan.season.reset`), `handleAddStory` (`mandan.story.publish`), `handleToggleApplause` (`mandan.story.applaud`), and `handleTrafficSpike` (`matchday.traffic.spike` — 250 streak calculations simulating peak load) in `recordTracedInteraction`.
- `components/StreakHero.tsx`: Displays crisis status pill (`role="status"`, `aria-live="polite"`), 3 KPI cards (`losing-streak-count`, `relegation-rank`, `points-to-safety`), and 4 live match simulator buttons (`Loss 0–2`, `Draw 1–1`, `Win 2–1`, `Reset Seed`).
- `components/StandingsTable.tsx`: Renders sorted standings inside a scrollable `.table-wrap` with semantic `<table caption>`, `<th scope="col">`, highlighted Man Dan FC row, and zone pills (`Safe`, `2nd-from-Bottom`, `Bottom`).
- `components/TelemetryPanel.tsx`: Subscribes to `sentryRum.ts`, renders `LCP`, `INP`, and `CLS` target/rating cards (`vital-lcp`, `vital-inp`, `vital-cls`), **Simulate Matchday Traffic Spike** trigger, and live Sentry span list (`sentry-trace-list`).
- `components/FanReactionStories.tsx`: Renders story `<article>` cards with `aria-pressed` applause toggle buttons and a `noValidate` form validating submissions via `FanReactionInputSchema.safeParse()` with a `role="alert"` error banner.

### End-to-End Tests (`e2e/`)
- `streak-tracker.spec.ts`: Two Playwright tests verifying (1) initial `6`-loss streak & `-3 pts` delta, escalating to `7` on loss, and resetting to `0` / `LEVEL` on win; and (2) firing `matchday.traffic.spike` telemetry span and publishing a Zod-validated story asserted via `getByRole('heading', { name: 'Defensive spacing needs urgent overhaul' })`.

---

## 5. Data Flow, CI Pipeline & Observability Architecture

```text
User Action (Match Button / Story Form / Traffic Spike)
  │
  ▼
App.tsx ──► recordTracedInteraction() ──► Sentry.startSpan() + traceHistory
  │                                            │
  ├──► Pure Domain Engine (streakEngine.ts)    ▼
  │     ├─ calculateStreakMetrics()       TelemetryPanel.tsx (live spans + LCP/INP/CLS)
  │     ├─ computeRelegationDelta()
  │     ├─ applyMatchToStandings()
  │     └─ FanReactionInputSchema.safeParse()
  │
  ▼
Immutable React State Update ──► StreakHero / StandingsTable / FanReactionStories
```

### Verified Local CI & Lighthouse Snapshot
- **`npm run ci:local`**: `tsc --noEmit` (0 errors) → `eslint .` (0 errors/warnings) → `vitest run` (`9/9` passed) → `vite build` (`dist/index.html` 0.66 kB, `index-DmiCegh5.css` 3.49 kB, `index-lRgb4khl.js` 438.28 kB) → `playwright test` (`2/2` passed).
- **Lighthouse CLI (`http://127.0.0.1:4173`)**: **Accessibility 100**, Best Practices 96, SEO 91, Performance 66 (`FCP 0.8s`, `LCP 0.8s`, `CLS 0`).
- **Live Web Vitals Under Simulated Matchday Traffic Spike**: `LCP: 244 ms (GOOD)`, `INP: 520 ms (POOR)`, `CLS: 0 (GOOD)`.
