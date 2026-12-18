# Task Decomposition

This document decomposes Exercises 3.1 and 3.2 in `lab06-ex3-verification-monorepo` into discrete, verifiable work packages mapped directly to the repository's commit history and 4 automated quality gates.

## 1. Work Breakdown by Milestone

### Task 1 - Monorepo Workspace, Strict TypeScript & ESLint Foundation
- **Scope:** Root workspace setup and toolchain installation.
- **Commit:** `8f40d67` (`chore: init monorepo workspace, TypeScript strict config and ESLint security boundaries`)
- **Deliverables:**
  - `.gitignore` excluding build, test, coverage, and local environment files.
  - `package.json` configuring `workspaces: ["packages/*"]` and root scripts (`dev:web`, `typecheck`, `lint`, `test:unit`, `test:e2e`, `verify:all`).
  - `tsconfig.base.json` enforcing `strict`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`, `noImplicitReturns`, and `isolatedModules`.
  - `eslint.config.js` enforcing `no-eval`, `no-implied-eval`, `no-new-func`, `no-console` warning, `@typescript-eslint/no-explicit-any`, and `@typescript-eslint/no-unused-vars`.
  - `packages/web/package.json` (`@lab06/web`) and `packages/api/package.json` (`@lab06/api`).
  - Dependency installation (`react@19`, `react-dom@19`, `zod`, `typescript`, `vite`, `@vitejs/plugin-react`, `eslint`, `typescript-eslint`, `vitest`, `@playwright/test`) and Playwright Chromium installation.
- **Verification:** `npm run typecheck` and `npm run lint` script wiring ready for subsequent tasks.

### Task 2 - AAIF `AGENTS.md` Monorepo Scoping Hierarchy (Exercise 3.1 Part A)
- **Scope:** Deterministic context boundaries for AI coding agents.
- **Commit:** `e0ce584` (`docs(ex3.1): add root and scoped sub-package AGENTS.md hierarchy per AAIF standard`)
- **Deliverables:**
  - `AGENTS.md`: Root contract defining scoping precedence, Node >= 20 setup, 4 mandatory quality gates, Zod/TypeScript rules, forbidden patterns, and PR workflow.
  - `packages/web/AGENTS.md`: Scoped frontend rules overriding root for `packages/web/` (React 19, Vite, Zod schemas, WCAG 2.2 AA semantics).
  - `packages/api/AGENTS.md`: Scoped backend rules overriding root for `packages/api/` (untrusted input validation, XSS/constant-time CSRF security, structured error spans, Vitest unit test mandate).
- **Verification:** Scoped contracts referenced by `.github/pull_request_template.md`.

### Task 3 - `@lab06/web` and `@lab06/api` Implementation (Exercise 3.2)
- **Scope:** Production TypeScript modules demonstrating the 6 High-Verification Differentiators.
- **Commit:** `7e64dbb` (`feat(ex3.2): implement strict TS/Zod web and api packages with WCAG 2.2 AA and security guards`)
- **Deliverables:**
  - `packages/web/tsconfig.json`, `packages/web/vite.config.ts`, `packages/web/index.html`, `packages/web/src/main.tsx`.
  - `packages/web/src/schemas/submission.schema.ts`: `evidenceSubmissionSchema` (strict HTTPS URL check + trimmed title), `EvidenceSubmission`, `VerifiedItem`.
  - `packages/web/src/App.tsx`: Controlled form with `useId()`, `<label htmlFor>`, `role="alert"` error feedback, and `<button type="button">` verification toggles with dynamic `aria-pressed` and `aria-label`.
  - `packages/api/tsconfig.json`.
  - `packages/api/src/security.ts`: `sanitizeTextAgainstXss`, `verifyTokenConstantTime`, `sessionRequestSchema`, `SessionRequestPayload`.
  - `packages/api/src/telemetry.ts`: `ErrorSpanEvent` and `captureStructuredErrorSpan`.
- **Verification:** Gate 1 (`npm run typecheck`) and Gate 2 (`npm run lint`) pass with 0 errors.

### Task 4 - Vitest Unit Suite & Playwright E2E Suite (Exercise 3.1 Part B)
- **Scope:** Deterministic bug-reproduction unit tests and headless browser verification.
- **Commit:** `2a0200a` (`test(ex3.1): add Vitest bug-reproduction unit suite and Playwright E2E suite`)
- **Deliverables:**
  - `vitest.config.ts` targeting `packages/*/src/__tests__/**/*.test.ts`.
  - `packages/web/src/__tests__/submission.test.ts`: Tests rejecting `http://` and `javascript:` URLs and verifying trimmed valid `https://` payloads.
  - `packages/api/src/__tests__/security.test.ts`: Tests verifying `<script>` XSS neutralization, constant-time token comparison across equal/unequal lengths, and structured error span output.
  - `playwright.config.ts` managing `npm run dev:web` on `http://127.0.0.1:5173`.
  - `e2e/core-flow.spec.ts`: End-to-end test validating invalid URL `role="alert"` error rendering, valid submission heading creation, and `aria-pressed` toggling.
- **Verification:** Gate 3 (`npm run test:unit`: 2 files, 5 tests passed) and Gate 4 (`npm run test:e2e`: 1 test passed).

### Task 5 - 4-Gate GitHub Actions CI, PR Template & Skills Matrix
- **Scope:** Automated CI enforcement and differentiator traceability.
- **Commit:** `7be8967` (`ci(ex3.1): add 4-gate GitHub Actions verification pipeline, PR template and 2026 skills matrix`)
- **Deliverables:**
  - `.github/workflows/ci.yml`: Executes Gate 1 (`npm run typecheck`), Gate 2 (`npm run lint`), Gate 3 (`npm run test:unit`), Playwright Chromium installation, and Gate 4 (`npm run test:e2e`) on `main` pushes and pull requests.
  - `.github/pull_request_template.md`: Checklist covering all 4 gates, `AGENTS.md` audit, and WCAG 2.2 AA compliance.
  - `docs/SKILLS_VERIFICATION_MATRIX.md`: Traceability table mapping the 6 differentiators to concrete repository artifacts.
- **Verification:** Full local pipeline pass via `npm run verify:all`.

### Task 6 - English Technical Documentation & Audit Suite
- **Scope:** Comprehensive English-only architecture, governance, failure-audit, and decomposition documentation grounded in the implemented repository.
- **Deliverables:**
  - `docs/PROJECT_STRUCTURE.md`
  - `docs/project-rules.md`
  - `docs/AI_FAILURE_AUDIT.md`
  - `docs/TASK_DECOMPOSITION.md`
- **Verification:** English-only content check and full regression pass via `npm run verify:all`.

## 2. Dependency & Verification Summary

| Task | Depends On | Primary Artifacts | Verification Gate | Status |
| :--- | :--- | :--- | :--- | :--- |
| Task 1 | None | `package.json`, `tsconfig.base.json`, `eslint.config.js` | Toolchain & scripts ready | Completed (`8f40d67`) |
| Task 2 | Task 1 | `AGENTS.md`, `packages/*/AGENTS.md` | Contract review | Completed (`e0ce584`) |
| Task 3 | Task 1, Task 2 | `packages/web/src/*`, `packages/api/src/*` | Gate 1 & Gate 2 | Completed (`7e64dbb`) |
| Task 4 | Task 3 | `vitest.config.ts`, `playwright.config.ts`, tests | Gate 3 & Gate 4 | Completed (`2a0200a`) |
| Task 5 | Task 2, Task 4 | `.github/workflows/ci.yml`, PR template, matrix | `npm run verify:all` | Completed (`7be8967`) |
| Task 6 | Task 1 - Task 5 | `docs/PROJECT_STRUCTURE.md`, `docs/project-rules.md`, `docs/AI_FAILURE_AUDIT.md`, `docs/TASK_DECOMPOSITION.md` | English check & `npm run verify:all` | Completed |

## 3. Definition of Done

A work item in this repository is considered complete only when:
1. All code complies with root `AGENTS.md` and the applicable sub-package `AGENTS.md`.
2. `npm run verify:all` exits with status `0` across all 4 gates (`typecheck`, `lint`, `test:unit`, `test:e2e`).
3. New bug fixes or security controls include deterministic Vitest regression tests.
4. Pull request checklist items in `.github/pull_request_template.md` are satisfied.
