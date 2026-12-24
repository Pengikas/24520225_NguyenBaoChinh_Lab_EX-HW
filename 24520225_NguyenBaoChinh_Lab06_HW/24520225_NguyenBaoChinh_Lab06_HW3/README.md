# Man Dan FC Streak Tracker, CI/CD & Sentry RUM Observability

Production full-featured React 19 + TypeScript strict dashboard tracking Man Dan FC's live consecutive losing streak, 2nd-from-bottom relegation delta, post-match fan reaction stories, automated GitHub Actions CI, and Sentry Real User Monitoring (`browserTracingIntegration()` + Core Web Vitals `LCP`, `INP`, `CLS`).

- **Live Production URL**: `https://man-dan-fc-streak-tracker.vercel.app` *(update with your deployed Vercel/Netlify URL after running `npx vercel --prod`)*
- **Accessibility**: WCAG 2.2 AA compliant (Lighthouse Accessibility >= 95)

## Architecture Overview

```mermaid
flowchart LR
  User["Browser (React 19 + WCAG 2.2 AA)"] --> Engine["Pure Streak & Standings Engine (Zod + TS Strict)"]
  User --> RUM["@sentry/react browserTracingIntegration + web-vitals (LCP/INP/CLS)"]
  RUM --> Sentry["Sentry Cloud RUM / Local Trace HUD"]
  PR["GitHub Pull Request"] --> CI[".github/workflows/ci.yml"]
  CI --> T1["tsc --noEmit"]
  CI --> T2["ESLint 9"]
  CI --> T3["Vitest Streak-Edge Tests"]
  CI --> T4["Playwright Headless E2E"]
```

## Quick Start & Verification
```bash
cp .env.example .env
npm install
npx playwright install chromium
npm run ci:local
npm run dev
```
