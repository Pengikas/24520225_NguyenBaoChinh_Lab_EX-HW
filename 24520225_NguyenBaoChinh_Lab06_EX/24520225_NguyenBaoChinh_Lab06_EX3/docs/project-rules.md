# Project Rules

This document consolidates the mandatory engineering, security, accessibility, and verification rules enforced across `lab06-ex3-verification-monorepo`. It derives directly from `AGENTS.md`, `packages/web/AGENTS.md`, `packages/api/AGENTS.md`, `tsconfig.base.json`, `eslint.config.js`, `.github/workflows/ci.yml`, and `.github/pull_request_template.md`.

## 1. Monorepo Scoping Hierarchy (AAIF Standard)

- **Precedence:** Localized `AGENTS.md` files inside `packages/web/` and `packages/api/` take precedence over the root `AGENTS.md` for all files within their respective package directories.
- **Inheritance:** Root `AGENTS.md` rules remain mandatory unless explicitly narrowed or overridden by a sub-package `AGENTS.md`.
- **Environment Baseline:** Node.js >= 20 LTS with npm workspaces (`packages/*`). Dependencies are installed via `npm ci` (CI) or `npm install` (local), and Chromium is installed via `npx playwright install chromium`.

## 2. TypeScript Strictness & Runtime Validation

All workspace packages extend `tsconfig.base.json` and must satisfy:

- `strict: true`
- `noUnusedLocals: true`
- `noUnusedParameters: true`
- `noUncheckedIndexedAccess: true`
- `noImplicitReturns: true`
- `isolatedModules: true`

Additional type and schema rules:

- `@typescript-eslint/no-explicit-any` is configured as an `error` in `eslint.config.js`. Untyped `any` casts are forbidden.
- Unused variables must be removed or explicitly prefixed with `_` (`argsIgnorePattern: '^_'`).
- Every external, user-supplied, or untrusted payload must be validated at runtime with **Zod** (`evidenceSubmissionSchema` in `packages/web/src/schemas/submission.schema.ts`, `sessionRequestSchema` in `packages/api/src/security.ts`).

## 3. Security & Boundary Restrictions

- **Forbidden Constructs:** Never use `eval` (`no-eval: error`), implied eval (`no-implied-eval: error`), or `new Function` (`no-new-func: error`).
- **Console Discipline:** `no-console` warns on standard `console.log` calls; only `console.warn` and `console.error` are permitted.
- **Secret Management:** Never hardcode API keys, database URLs, or session secrets in source files. Never commit `.env` or `.env.local` (enforced in `.gitignore`).
- **Rule Integrity:** Never bypass CI checks or weaken ESLint or TypeScript rules to make a build pass.
- **Backend Security (`packages/api`):**
  - Treat all incoming payloads, headers, and query parameters as untrusted and validate with Zod.
  - Sanitize untrusted text output against XSS (`sanitizeTextAgainstXss`).
  - Compare CSRF and session tokens in constant time using `crypto.timingSafeEqual` after pre-checking UTF-8 buffer lengths (`verifyTokenConstantTime`).
  - Never expose raw stack traces to clients; emit structured `ErrorSpanEvent` records via `captureStructuredErrorSpan`.

## 4. Frontend & WCAG 2.2 AA Accessibility Mandate (`packages/web`)

- **Framework Separation:** Use React 19 (`createRoot` from `react-dom/client`) and Vite. Keep pure Zod schemas and domain types in `src/schemas/` separate from UI components.
- **Semantic Interactive Controls:** All buttons must use `<button type="button">` or `<button type="submit">`. Clickable `<div>` or `<span>` elements are forbidden.
- **Toggle Semantics:** Stateful toggle buttons must expose dynamic `aria-pressed` booleans and descriptive `aria-label` strings (e.g., `aria-label={\`Verify ${item.title}\`}`).
- **Form & Input Labeling:** Every `<input>` must have an explicit `<label htmlFor={id}>` connected via React `useId()`, and forms must submit via native `<form onSubmit={...}>`.
- **Accessible Error Feedback:** Validation errors must be rendered in an accessible alert region (`role="alert"`).

## 5. Mandatory 4 Quality Gates & Testing Rules

Every change must pass all 4 automated quality gates locally (`npm run verify:all`) and in GitHub Actions (`.github/workflows/ci.yml`) before merging:

1. **Gate 1 - Static Type Checking:** `npm run typecheck` (`tsc -p packages/web/tsconfig.json --noEmit && tsc -p packages/api/tsconfig.json --noEmit`) with zero errors.
2. **Gate 2 - Linting & Security Boundaries:** `npm run lint` (`eslint .`) with zero errors.
3. **Gate 3 - Vitest Unit Suite:** `npm run test:unit` (`vitest run`). Every bug fix or security guardrail must include a deterministic bug-reproduction unit test under `packages/*/src/__tests__/` that fails before the fix and passes after.
4. **Gate 4 - Playwright E2E Suite:** `npm run test:e2e` (`playwright test`) verifying core user flows and accessibility attributes in headless Chromium.

## 6. Git & Pull Request Guidelines

- **Conventional Commits:** Prefix all commit messages with `feat:`, `fix:`, `test:`, `ci:`, `docs:`, or `chore:` (with optional scope, e.g., `docs(ex3.1):` or `feat(ex3.2):`).
- **PR Checklist:** Every pull request targeting `main` must complete all checkboxes in `.github/pull_request_template.md`, confirming all 4 gates passed, AI-generated code was audited against `AGENTS.md`, and WCAG 2.2 AA compliance was verified.
