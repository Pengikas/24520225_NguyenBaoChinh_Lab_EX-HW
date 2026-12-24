# Project Rules — Lab 06 Homework 3 (`24520225_NguyenBaoChinh_Lab06_HW3`)

This document defines the mandatory engineering, TypeScript strictness, Sentry RUM observability, WCAG 2.2 AA accessibility, CI/CD, and Git hygiene standards for **`24520225_NguyenBaoChinh_Lab06_HW3`**. All changes across `src/`, `e2e/`, `.github/`, and root documentation files must comply with these rules.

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

## 3. Sentry RUM & Core Web Vitals Instrumentation

- **Modern `@sentry/react` v9 API Only**: Always use `Sentry.browserTracingIntegration()` and `Sentry.startSpan()` in `src/observability/sentryRum.ts`. Never reintroduce deprecated v7 APIs such as `new BrowserTracing()` from `@sentry/tracing`.
- **Idempotent Initialization**: Guard `initSentryRum()` with `if (sentryInitialized) return;` so repeated calls (including React `StrictMode` double mounts in development) never re-register duplicate listeners or SDK instances.
- **Core Web Vitals Coverage**: Keep `onLCP`, `onINP`, and `onCLS` subscribed with `{ reportAllChanges: true }`, forwarding values to `Sentry.setMeasurement()` and `Sentry.addBreadcrumb()` as well as the live `TelemetryPanel` subscribers.
- **Graceful Local Telemetry Fallback**: When `VITE_SENTRY_DSN` is empty or unset, initialize local tracing and Web Vitals reporting cleanly without crashing or blocking user interactions. Report active mode honestly via `isSentryDsnConfigured()`.
- **Bounded Trace Buffer**: Cap `traceHistory` at 20 events in memory and display the latest 8 spans in `TelemetryPanel.tsx` to avoid unbounded DOM/memory growth during repeated traffic spikes.
- **Zero Hardcoded Secrets**: Never hardcode live Sentry DSNs or API tokens in source code; keep only blank/placeholder keys in `.env.example`.

---

## 4. WCAG 2.2 AA Accessibility & Zero-CLS Layout Rules

- **Lighthouse Accessibility Gate**: Maintain **Lighthouse Accessibility >= 95** (verified baseline: **100/100**).
- **High-Contrast Dark Palette (`src/index.css`)**: Preserve readable contrast ratios across dark surfaces (`#070d1a`, `#0f172a`, `#16233b`), keeping body text `#f8fafc` and muted text `#cbd5e1` (`> 10:1` contrast on `#0f172a`). Never regress muted labels to low-contrast grays such as `#64748b`.
- **Touch Targets & Focus Visibility**:
  - Enforce `min-height: 44px` on all `.btn` interactive controls.
  - Keep `:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }` un-suppressed across all controls.
- **Semantic HTML & ARIA**:
  - Retain `<html lang="en">`, `.skip-link` pointing to `#main-dashboard`, `<header>`, `<nav aria-label="Primary navigation">`, `<main id="main-dashboard">`, and a strict `h1 -> h2 -> h3` heading hierarchy.
  - Keep `<table caption>`, `<th scope="col">`, `role="status"` + `aria-live="polite"` on the crisis level pill, `aria-pressed` + descriptive `aria-label` on applause toggle buttons, `aria-hidden="true"` on decorative `lucide-react` icons, and explicit `<label htmlFor="...">` bindings on every form input.
- **Zero-CLS Reserved Layout**: Preserve `min-height: 108px` on `.stat-box` and `min-height: 210px` on `.story-card` so hydrating Core Web Vital readings and inserting new fan stories keep `CLS` at `0` (`<= 0.10` budget).

---

## 5. Automated Testing & CI/CD Pipeline Rules

- **ESLint 9 Flat Config**: Keep `eslint.config.js` running `@eslint/js`, `typescript-eslint`, and `eslint-plugin-react-hooks` with zero errors and zero warnings. Prefix intentionally unused parameters with `_`.
- **Vitest Scope Isolation (`vitest.config.ts`)**: Always keep `include: ['src/**/*.test.ts']` and `exclude: ['e2e/**', 'node_modules/**']` so Vitest never attempts to execute Playwright E2E spec files.
- **Playwright Strict-Mode Locators (`e2e/streak-tracker.spec.ts`)**: Target unambiguous semantic roles (`getByRole('heading', ...)`, `getByRole('button', ...)`, `getByLabel(...)`) or explicit `getByTestId(...)` attributes rather than loose `getByText(...)` queries that can collide with live telemetry span descriptions.
- **Reproducible CI Workflow (`.github/workflows/ci.yml`)**: Keep `package-lock.json` committed so `npm ci` runs deterministically in GitHub Actions, and preserve all 5 CI gates on every `push` and `pull_request` to `main`:
  1. `npm run typecheck` (`tsc --noEmit`)
  2. `npm run lint` (`eslint .`)
  3. `npm run test:unit` (`vitest run`)
  4. `npm run build` (`tsc --noEmit && vite build`)
  5. `npm run test:e2e` (`playwright test`)
- **Pre-Commit Local Verification**: Run `npm run ci:local` and confirm exit code `0` before committing code or test changes.

---

## 6. Documentation, Evidence & Git Hygiene

- **Audit Trail Discipline**: Keep `AI_FAILURE_AUDIT.md` preserved and accurate whenever new AI-assisted defects or tooling regressions are discovered and fixed. Never fabricate passing metrics or delete existing verified audit entries.
- **1-to-1 Evidence Mapping**: Maintain 6 strictly unique, unshared screenshots in `evidence/` matching each Homework 3 rubric criterion (`01_` through `06_`).
- **Ignored Artifacts**: Keep `node_modules/`, `dist/`, `coverage/`, `playwright-report/`, `test-results/`, `.env`, `.env.local`, `*.log`, and `.DS_Store` in `.gitignore`. Keep temporary capture scripts and raw Lighthouse HTML/JSON reports outside the repository.
- **Focused Local Commits**: Commit each logical change separately with clear Conventional Commit messages (e.g., `chore:`, `feat(domain):`, `feat(observability):`, `feat(ui):`, `ci(qa):`, `docs:`) on the isolated HW3 repository root.
