# Project Rules — Lab 06 Homework 6 (`24520225_NguyenBaoChinh_Lab06_HW6`)

This document defines the mandatory engineering, TypeScript strictness, Sentry RUM observability, exception monitoring, WCAG 2.2 AA accessibility, CI/CD, and Git hygiene standards for **`24520225_NguyenBaoChinh_Lab06_HW6`**. All changes across `src/`, `e2e/`, `.github/`, and root documentation files must comply with these rules.

---

## 1. TypeScript Strict & React 19 Standards

- **Strict Compiler Flags (`tsconfig.json`)**: Preserve all strict compiler options across `src`, `e2e`, `vite.config.ts`, `vitest.config.ts`, and `playwright.config.ts`:
  - `"strict": true`
  - `"noUnusedLocals": true`
  - `"noUnusedParameters": true`
  - `"noUncheckedIndexedAccess": true`
  - `"noFallthroughCasesInSwitch": true`
  - `"noEmit": true`
- **ESM & React 19 Entry**: Keep `"type": "module"` in `package.json`, mount exclusively via React 19 `createRoot` inside `<StrictMode>`, and wrap `<App />` in `<Sentry.ErrorBoundary>` with a semantic `role="alert"` fallback in `src/main.tsx`.
- **Single-Pass Production Build**: Keep `npm run build` running `tsc --noEmit && vite build` so type errors block bundling.

---

## 2. Domain Purity, Immutability & Zod Validation

- **Pure Domain Layer (`src/domain/streakEngine.ts`)**: Keep streak, standings, and relegation calculations free of React, DOM, or Sentry side effects so they remain directly unit-testable in Node.
- **Streak-Edge Safety**: `calculateStreakMetrics()` must always:
  - Filter strictly to `m.status === 'FT'` (and `m.competition === 'LEAGUE'` when `leagueOnly` is true) so `SCHEDULED`, `POSTPONED`, and `CUP` fixtures never distort the active league streak.
  - Sort defensively by `Date.parse(playedAt)` ascending before walking consecutive results.
  - Reset `currentLosingStreak` to `0` on any win (`W`) or draw (`D`) while preserving `longestLosingStreak`.
- **Immutable Standings Updates**: `sortLeagueStandings()` and `applyMatchToStandings()` must copy arrays and club records rather than mutating inputs in place.
- **Strict Zod Form Validation**: Always validate user-submitted fan reaction stories via `FanReactionInputSchema.safeParse(...)` before appending to state. Surface field-level messages inside an accessible `role="alert"` container (`noValidate` on `<form>` so native tooltips do not bypass consistent Zod feedback).

---

## 3. Sentry RUM, Trace Propagation & Exception Monitoring

- **Single Source of Truth (`src/lib/observability.ts`)**: Maintain the Homework 6 Code Contract inside `src/lib/observability.ts`:
  - Export `TRACE_PROPAGATION_TARGETS: (string | RegExp)[] = ['localhost', /^https:\/\/api\.s3t-lab6\.uit\.edu\.vn/]` and never broaden the regex to untrusted third-party origins.
  - Export idempotent `initObservability()` using `Sentry.browserTracingIntegration()`, `tracesSampleRate: 1.0`, and `tracePropagationTargets: TRACE_PROPAGATION_TARGETS`, defaulting `environment` to `'production'` and `release` to `'mandan-fc-tracker@1.0.0'`.
  - Export `trackCoreWebVitals(metric)` calling `Sentry.setMeasurement(metric.name, metric.value, unit)` with `''` for `CLS` and `'millisecond'` for `LCP`/`INP`.
  - Export `captureProductionException(error, context)` calling `Sentry.captureException(error, { extra: context })` and returning a non-empty Event ID (`local_evt_${Date.now()}` fallback when Sentry returns an empty string locally).
- **Delegation from `src/observability/sentryRum.ts`**: `initSentryRum()` must delegate SDK initialization to `initObservability()` and forward Core Web Vitals measurements via `trackCoreWebVitals({ name, value: reading.value })`, re-exporting `captureProductionException` and `TRACE_PROPAGATION_TARGETS`. Never duplicate `Sentry.init()` calls or leave unused local env declarations behind.
- **Modern `@sentry/react` v9 API Only**: Always use `Sentry.browserTracingIntegration()`, `Sentry.startSpan()`, `Sentry.setMeasurement()`, and `Sentry.captureException()`. Never reintroduce deprecated v7 APIs such as `new BrowserTracing()` from `@sentry/tracing`.
- **Live Telemetry HUD Requirements (`src/components/TelemetryPanel.tsx`)**:
  - Display active `TRACE_PROPAGATION_TARGETS` clearly in the panel header.
  - Provide the **Test Sentry Exception** button triggering `captureProductionException()`.
  - Render captured exceptions inside `data-testid="sentry-captured-exception"` with `role="status"` and `aria-live="polite"`, displaying both the error message and the returned Event ID.
- **Core Web Vitals Coverage**: Keep `onLCP`, `onINP`, and `onCLS` subscribed with `{ reportAllChanges: true }`, forwarding values to `trackCoreWebVitals()`, `Sentry.addBreadcrumb()`, and the live `TelemetryPanel` subscribers.
- **Graceful Local Fallback & Bounded Buffer**: Run cleanly when `VITE_SENTRY_DSN` is unset (reporting active mode via `isSentryDsnConfigured()`), cap `traceHistory` at 20 events in memory (display latest 8 spans in UI), and never hardcode live Sentry DSNs or secrets.

---

## 4. WCAG 2.2 AA Accessibility & Zero-CLS Layout Rules

- **Lighthouse Accessibility Gate**: Maintain **Lighthouse Accessibility >= 95** (verified HW6 score: **100/100**; 26 passed audits, 0 scored failures).
- **High-Contrast Dark Palette (`src/index.css`)**: Preserve readable contrast ratios across dark surfaces (`#070d1a`, `#0f172a`, `#16233b`), keeping body text `#f8fafc`, muted text `#cbd5e1` (`> 10:1` on `#0f172a`), `.btn--danger` (`#ffffff` on `#991b1b`), and `.alert-error` (`#fee2e2` on `#7f1d1d`). Never regress muted labels to low-contrast grays such as `#64748b`.
- **Touch Targets & Focus Visibility**:
  - Enforce `min-height: 44px` on all `.btn` interactive controls.
  - Keep `:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }` un-suppressed across all controls.
- **Semantic HTML & ARIA**:
  - Retain `<html lang="en">`, `.skip-link` pointing to `#main-dashboard`, `<header>`, `<nav aria-label="Primary navigation">`, `<main id="main-dashboard">`, and a strict `h1 -> h2 -> h3` heading hierarchy.
  - Keep `<table caption>`, `<th scope="col">`, `role="status"` + `aria-live="polite"` on the crisis level pill and Sentry captured-exception banner, `aria-pressed` on applause toggle buttons, `aria-hidden="true"` on decorative `lucide-react` icons, and explicit `<label htmlFor="...">` bindings on every form input.
- **Zero-CLS Reserved Layout**: Preserve `min-height: 108px` on `.stat-box` and `min-height: 210px` on `.story-card` so hydrating Core Web Vital readings and inserting new fan stories keep `CLS` at `0` (`<= 0.10` budget).

---

## 5. Automated Testing & CI/CD Pipeline Rules

- **ESLint 9 Flat Config**: Keep `eslint.config.js` running `@eslint/js`, `typescript-eslint`, and `eslint-plugin-react-hooks` with zero errors and zero warnings. Prefix intentionally unused parameters with `_`.
- **Vitest Scope Isolation (`vitest.config.ts`)**: Always keep `include: ['src/**/*.test.ts']` and `exclude: ['e2e/**', 'node_modules/**']` so Vitest never attempts to execute Playwright E2E spec files.
- **Vitest ESM Mocking Rule (`@sentry/react` v9)**: Because `@sentry/react` v9 exports non-configurable ESM module namespaces under `"type": "module"`, unit tests must mock `@sentry/react` at module level using `vi.mock('@sentry/react', ...)` and `vi.mocked(...)` with `beforeEach(() => vi.clearAllMocks())` instead of calling `vi.spyOn(Sentry, ...)`.
- **Playwright Strict-Mode Locators (`e2e/streak-tracker.spec.ts`)**: Target unambiguous semantic roles (`getByRole('heading', ...)`, `getByRole('button', ...)`, `getByLabel(...)`) or explicit `getByTestId(...)` attributes rather than loose `getByText(...)` queries that can collide with live telemetry span descriptions.
- **Reproducible CI Workflow (`.github/workflows/ci.yml`)**: Keep `package-lock.json` committed so `npm ci` runs deterministically in GitHub Actions. Preserve workflow name **`Full-Stack CI Quality Pipeline`**, triggers `on: [push, pull_request]`, and job `quality-gate` (Node.js 20, npm cache) running all 5 quality gates:
  1. `npm run typecheck` (`tsc --noEmit`)
  2. `npm run lint` (`eslint .`)
  3. `npm run test` (`vitest run` — alias matching `"test:unit"`)
  4. `npm run build` (`tsc --noEmit && vite build`)
  5. `npx playwright test` (after `npx playwright install --with-deps chromium`)
- **Pre-Commit Local Verification**: Run `npm run ci:local` and confirm exit code `0` (`12/12` Vitest unit tests, `3/3` Playwright E2E tests) before committing code or test changes.

---

## 6. Documentation, Evidence & Git Hygiene

- **Audit Trail Discipline**: Keep `AI_FAILURE_AUDIT.md` preserved and accurate whenever new AI-assisted defects or tooling regressions are discovered and fixed. Never fabricate passing metrics or delete existing verified audit entries.
- **Strictly Unique 1-to-1 Evidence Mapping**:
  - Maintain **3 strictly unique, unshared HW6 screenshots** in `evidence/`:
    - `evidence/hw6_01_fullstack_ci_quality_pipeline.png` (Gate 1: Full-Stack CI Pipeline)
    - `evidence/hw6_02_sentry_error_and_web_vitals_monitoring.png` (Gate 2: Real-Time Error & Web Vitals Monitoring)
    - `evidence/hw6_03_wcag_lighthouse_and_e2e_streak_edge.png` (Gate 3: Production Accessibility & Streak Accuracy)
  - Preserve the inherited HW3 evidence archive (`evidence/01_..`–`06_..`) without reusing files across HW6 gates.
- **Ignored Artifacts**: Keep `node_modules/`, `dist/`, `coverage/`, `playwright-report/`, `test-results/`, `.env`, `.env.local`, `*.log`, and `.DS_Store` in `.gitignore`. Keep temporary capture scripts and raw Lighthouse HTML/JSON reports outside the repository.
- **Explicit File Staging & Focused Commits**: Never use `git add .` or `git add -A`. Stage only the exact files belonging to each logical commit using clear Conventional Commit messages (e.g., `feat(observability):`, `feat(ui):`, `ci(hw6):`, `docs(hw6):`) on `main`.
