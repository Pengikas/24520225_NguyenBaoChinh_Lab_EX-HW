# Homework 6 Code Contract — Evidence Report (Strictly 1-to-1 Unique)

| # | Production Quality Gate | Dedicated Unique Evidence File | Status |
| :---: | :--- | :--- | :---: |
| 1 | Full-Stack CI Pipeline (`Full-Stack CI Quality Pipeline`: `tsc`, ESLint, Vitest 12/12, Playwright E2E 3/3) | `./hw6_01_fullstack_ci_quality_pipeline.png` | PASS |
| 2 | Real-Time Error & Web Vitals Monitoring (`src/lib/observability.ts`: `tracePropagationTargets`, `captureException`, `LCP`/`INP`/`CLS`) | `./hw6_02_sentry_error_and_web_vitals_monitoring.png` | PASS |
| 3 | Production Accessibility & Streak Accuracy (Lighthouse Accessibility `100/100 >= 95` + Playwright E2E streak-edge assertions) | `./hw6_03_wcag_lighthouse_and_e2e_streak_edge.png` | PASS (100/100) |

---

## 1. Full-Stack CI Pipeline (`.github/workflows/ci.yml`)
![HW6 Evidence 1 — Full-Stack CI Quality Pipeline](./hw6_01_fullstack_ci_quality_pipeline.png)

## 2. Real-Time Error & Web Vitals Monitoring (`src/lib/observability.ts`)
![HW6 Evidence 2 — Real-Time Sentry Error & Web Vitals Monitoring](./hw6_02_sentry_error_and_web_vitals_monitoring.png)

## 3. Production Accessibility & Streak Accuracy (Lighthouse 100/100 + Playwright E2E)
![HW6 Evidence 3 — Lighthouse Accessibility 100/100 & Playwright E2E Streak-Edge](./hw6_03_wcag_lighthouse_and_e2e_streak_edge.png)
