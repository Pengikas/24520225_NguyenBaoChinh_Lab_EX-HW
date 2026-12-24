# AI_FAILURE_AUDIT.md — Verification & Failure Audit Report (15% Weight)

## Purpose
This audit documents concrete defects, edge-case regressions, and library-version hallucinations encountered when prototyping with AI assistants during Homework 3, together with the deterministic tests and code fixes implemented to permanently prevent them.

---

## Audit Entry #1 — Unsorted Match Timestamps & Postponed Fixtures Breaking Streak Calculation
- **Failure Symptom**: An initial AI-generated `calculateLosingStreak` iterated directly over the array order and broke on any match with `goalsFor === goalsAgainst` (including `0–0` `SCHEDULED` or `POSTPONED` fixtures), falsely resetting an active 6-match losing streak to `0`.
- **Root Cause**: Assumed API responses are always chronologically sorted and failed to filter on `status === 'FT'` and `competition === 'LEAGUE'`.
- **Verified Fix**: Implemented chronological sorting by `Date.parse(playedAt)` and explicit filtering (`m.status === 'FT' && (!leagueOnly || m.competition === 'LEAGUE')`) in `src/domain/streakEngine.ts`.
- **Regression Guard**: Added dedicated Vitest tests in `src/domain/streakEngine.test.ts` covering unsorted dates, `SCHEDULED`/`POSTPONED` matches, and `CUP` match exclusion.

## Audit Entry #2 — Outdated Sentry v7 `new BrowserTracing()` API Hallucination
- **Failure Symptom**: AI boilerplate suggested importing `new BrowserTracing()` from `@sentry/tracing` (deprecated/removed in `@sentry/react` v8/v9), causing TypeScript strict compilation failures.
- **Root Cause**: Training data lag referencing legacy Sentry SDK v7 APIs.
- **Verified Fix**: Migrated to official `@sentry/react` v9 functional integration `Sentry.browserTracingIntegration()` and `Sentry.startSpan(...)` in `src/observability/sentryRum.ts`, paired with `web-vitals` v4 (`onLCP`, `onINP`, `onCLS`).
- **Regression Guard**: Enforced by `tsc --noEmit` in `.github/workflows/ci.yml`.

## Audit Entry #3 — Vitest Discovering Playwright E2E Specs (`e2e/*.spec.ts`)
- **Failure Symptom**: Running `vitest run` without explicit `exclude` attempted to execute Playwright `e2e/streak-tracker.spec.ts`, throwing `Playwright Test did not expect test.describe() to be called here`.
- **Root Cause**: Default Vitest glob scans the entire repository.
- **Verified Fix**: Scoped `vitest.config.ts` explicitly to `include: ['src/**/*.test.ts']` and `exclude: ['e2e/**', 'node_modules/**']`.
- **Regression Guard**: Verified via `npm run ci:local` and `.github/workflows/ci.yml`.

## Audit Entry #4 — Cumulative Layout Shift (CLS) During Matchday Story Inserts
- **Failure Symptom**: Dynamically inserting new fan reaction stories and Core Web Vital badges caused vertical reflow spikes (`CLS > 0.12`).
- **Root Cause**: Stat cards and story tiles lacked reserved `min-height` dimensions before hydration/updates.
- **Verified Fix**: Reserved explicit `min-height` on `.stat-box` (`108px`) and `.story-card` (`210px`) in `src/index.css`, holding `CLS` at `0.00` during live matchday updates.
- **Regression Guard**: Monitored continuously via `onCLS` in `TelemetryPanel.tsx` and verified in Chrome Lighthouse.

## Audit Entry #5 — WCAG 2.2 AA Touch Target & Color Contrast Compliance
- **Failure Symptom**: Secondary action buttons defaulted to `32px` height and muted labels fell near `3.8:1` contrast ratio on dark surfaces.
- **Root Cause**: Generic dark-mode gray palette `#64748b` on `#0f172a` fails WCAG 2.2 AA `4.5:1`.
- **Verified Fix**: Upgraded muted foreground to `#cbd5e1` (`> 10:1` on `#0f172a`), enforced `min-height: 44px` on all `.btn` controls, added semantic `<button type="button" aria-pressed>`, `<main>`, skip link, and `<table caption>`.
- **Regression Guard**: Verified with Chrome DevTools Lighthouse Accessibility audit (`>= 95`).
