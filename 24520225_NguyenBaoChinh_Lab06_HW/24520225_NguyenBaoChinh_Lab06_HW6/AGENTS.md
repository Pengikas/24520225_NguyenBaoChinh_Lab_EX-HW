# AGENTS.md — Linux Foundation AAIF Repository Governance (`Lab06_HW6`)

## 1. Mission & Approved Technology Stack
This repository extends **Homework 3** to fulfill **Homework 6 Code Contract (Part 2, Slide 32): GitHub Actions CI & Sentry Observability**.
- **CI Pipeline (`.github/workflows/ci.yml`)**: `Full-Stack CI Quality Pipeline` (`quality-gate` job on `push` and `pull_request`) running `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, and `npx playwright test`.
- **Observability (`src/lib/observability.ts`)**: `@sentry/react` (`Sentry.browserTracingIntegration()`, `tracesSampleRate: 1.0`, `tracePropagationTargets: ['localhost', /^https:\/\/api\.s3t-lab6\.uit\.edu\.vn/]`, `trackCoreWebVitals`, `captureProductionException`) paired with `web-vitals` (`LCP`, `INP`, `CLS`).
- **Frontend & Testing**: React 19 (`createRoot`), TypeScript `strict: true`, Zod validation, Vitest (`12/12`), Playwright E2E (`3/3`), and WCAG 2.2 AA (Lighthouse Accessibility `100/100 >= 95`).

## 2. Mandatory Verification Pipeline
Run `npm run ci:local` before every commit:
1. `npm run typecheck` (`tsc --noEmit` — `0` errors)
2. `npm run lint` (`eslint .` — `0` errors / `0` warnings)
3. `npm run test` (Vitest unit & observability contract suite — `12/12` passed)
4. `npm run build` (production Vite bundle in `dist/`)
5. `npx playwright test` (headless Chromium E2E streak-edge & Sentry suite — `3/3` passed)

## 3. Strictly Forbidden Patterns
- **DO NOT** use `vi.spyOn` on non-configurable `@sentry/react` ESM namespace exports (use `vi.mock('@sentry/react', ...)`).
- **DO NOT** remove `tracePropagationTargets` or downgrade Lighthouse Accessibility below `95`.
- **DO NOT** commit `.env`, Sentry auth tokens, or plaintext secrets.
