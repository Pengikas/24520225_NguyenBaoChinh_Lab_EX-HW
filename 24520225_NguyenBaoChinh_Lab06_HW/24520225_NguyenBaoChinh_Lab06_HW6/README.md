# Man Dan FC Streak Tracker, GitHub Actions CI & Sentry Observability (`HW6`)

Production React 19 + TypeScript strict dashboard extending **Homework 3** to fulfill the **Homework 6 Code Contract (Part 2, Slide 32)**: `Full-Stack CI Quality Pipeline`, `src/lib/observability.ts` (`browserTracingIntegration()`, `tracePropagationTargets`, `trackCoreWebVitals`, `captureProductionException`), Vitest (`12/12`), Playwright E2E (`3/3`), and Lighthouse Accessibility `100/100`.

- **Live Production URL**: https://lab06-hw6-mandan-fc-observability.vercel.app
- **Accessibility**: WCAG 2.2 AA compliant (Lighthouse Accessibility: `100/100 >= 95`)

## Architecture Overview

```mermaid
flowchart LR
  User["Browser (React 19 + WCAG 2.2 AA)"] --> Engine["Pure Streak & Standings Engine (Zod + TS Strict)"]
  User --> Obs["src/lib/observability.ts (browserTracingIntegration + tracePropagationTargets)"]
  Obs --> Vitals["trackCoreWebVitals (LCP/INP/CLS) + captureProductionException"]
  PR["GitHub Pull Request"] --> CI[".github/workflows/ci.yml (quality-gate)"]
  CI --> T1["tsc --noEmit"]
  CI --> T2["ESLint 9"]
  CI --> T3["Vitest (12/12)"]
  CI --> T4["Playwright E2E (3/3)"]
```

## Quick Start & Verification
```bash
cp .env.example .env
npm install
npx playwright install chromium
npm run ci:local
npm run dev
```
