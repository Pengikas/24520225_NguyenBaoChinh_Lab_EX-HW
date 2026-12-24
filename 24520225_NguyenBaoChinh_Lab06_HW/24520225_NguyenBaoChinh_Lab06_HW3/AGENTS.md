# AGENTS.md — Linux Foundation AAIF Repository Governance (`Lab06_HW3`)

## 1. Mission & Approved Technology Stack
This repository implements **Homework 3: Man Dan FC Streak Tracker, CI/CD & Sentry Observability**.
- **Frontend**: React 19 (`createRoot`), Vite, TypeScript `strict: true`, Zod validation, WCAG 2.2 AA high-contrast UI (Lighthouse Accessibility `>= 95`).
- **Domain Engine (`src/domain/streakEngine.ts`)**: Pure chronological consecutive losing-streak calculation (`SCHEDULED`/`POSTPONED`/`CUP` edge-safe) and 2nd-from-bottom relegation delta computation.
- **Observability (`src/observability/sentryRum.ts`)**: `@sentry/react` (`browserTracingIntegration()`, `ErrorBoundary`, `startSpan`, `setMeasurement`) + `web-vitals` (`LCP`, `INP`, `CLS`).
- **CI/CD & Quality Gates**: GitHub Actions (`.github/workflows/ci.yml`), ESLint 9, Vitest streak-edge regression tests, and headless Playwright Chromium E2E tests.

## 2. Mandatory Verification Pipeline
Before every commit or PR, run `npm run ci:local`:
1. `npm run typecheck` (`tsc --noEmit` — `0` errors)
2. `npm run lint` (`eslint .` — `0` errors / `0` warnings)
3. `npm run test:unit` (Vitest streak-edge regression suite — 100% pass)
4. `npm run build` (clean Vite production bundle in `dist/`)
5. `npm run test:e2e` (headless Playwright E2E suite — 100% pass)

## 3. Strictly Forbidden Patterns
- **DO NOT** import deprecated Sentry v7 `@sentry/tracing` (`new BrowserTracing()`).
- **DO NOT** let Vitest glob execute `e2e/*.spec.ts` (keep `e2e/**` excluded in `vitest.config.ts`).
- **DO NOT** introduce `any` types, bypass `strict: true`, or regress Lighthouse Accessibility below `95`.
- **DO NOT** commit `.env` files or private Sentry auth tokens.
