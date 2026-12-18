# AI Failure Audit

## 1. Purpose and Methodology

AI-assisted ("vibe-coded") changes frequently introduce plausible-looking code that fails under edge cases, unsafe runtime inputs, timing attacks, or accessibility audits. This document audits the concrete failure modes targeted by `lab06-ex3-verification-monorepo`, maps each risk to deterministic controls implemented in the codebase, and records observed verification outcomes and residual gaps.

## 2. Failure-Mode Audit Matrix

| ID | AI Failure Mode | Root Cause If Unchecked | Implemented Control in Repo | Automated Verification Proof |
| :--- | :--- | :--- | :--- | :--- |
| F1 | **Agent Context Drift in Monorepo** | AI applies frontend rules to backend files or forgets package boundaries | AAIF `AGENTS.md` hierarchy (`AGENTS.md`, `packages/web/AGENTS.md`, `packages/api/AGENTS.md`) | Manual PR audit item in `.github/pull_request_template.md` |
| F2 | **Silent `any` & Unchecked Indexing** | Implicit `any`, unchecked `array[0]` or `record[key]` access crashing at runtime | `tsconfig.base.json` (`strict`, `noUncheckedIndexedAccess`), `eslint.config.js` (`no-explicit-any`), nullish fallbacks (`App.tsx`, `security.ts`) | Gate 1 (`npm run typecheck`) and Gate 2 (`npm run lint`) |
| F3 | **Permissive URL Validation (`javascript:` / `http://`)** | Relying solely on HTML `type="url"` or naive `.url()` allowing XSS/downgrade URIs | `evidenceSubmissionSchema` in `packages/web/src/schemas/submission.schema.ts` with `.url()` and `.refine((val) => val.startsWith('https://'))` | `submission.test.ts` (rejects `http://` & `javascript:`) and `e2e/core-flow.spec.ts` (`role="alert"`) |
| F4 | **Unsanitized Text Rendering / Stored XSS** | Passing raw user comments containing `<script>` or quotes downstream | `sanitizeTextAgainstXss` in `packages/api/src/security.ts` escaping `&`, `<`, `>`, `"`, `'` | `security.test.ts` (`neutralizes injected <script> payloads against XSS`) |
| F5 | **Timing Side-Channel & `timingSafeEqual` Crash** | Using `===` for token comparison or calling `crypto.timingSafeEqual` on unequal-length buffers (throws `RangeError`) | `verifyTokenConstantTime` in `packages/api/src/security.ts` checking UTF-8 `Buffer` byte lengths before `timingSafeEqual` | `security.test.ts` (equal-length match, unequal-length false without throw, equal-length mismatch) |
| F6 | **Inaccessible Custom UI Controls** | Clickable `<div>` tags, unlinked `<input>` elements, or missing toggle states | Semantic `<button>`, `useId()` + `<label htmlFor>`, `<form onSubmit>`, dynamic `aria-pressed`, `aria-label`, `role="alert"` in `packages/web/src/App.tsx` | `e2e/core-flow.spec.ts` (queries by accessible label/role and asserts `aria-pressed` transition) |
| F7 | **Unsafe Dynamic Execution & Debug Leaks** | AI inserting `eval`, `new Function`, or stray `console.log` statements | `no-eval`, `no-implied-eval`, `no-new-func`, `no-console` rules in `eslint.config.js` | Gate 2 (`npm run lint`) |
| F8 | **Raw Stack Trace Leakage on Unknown Throws** | Returning raw `Error` stack objects or crashing when non-`Error` values are thrown | `captureStructuredErrorSpan` in `packages/api/src/telemetry.ts` normalizing `Error` and non-`Error` values into `ErrorSpanEvent` | `security.test.ts` (`produces structured error tracing spans for observability`) |

## 3. Detailed Findings

### 3.1 Input Validation & Protocol Downgrade Prevention
- **Observed Implementation:** `packages/web/src/App.tsx` sets `noValidate` on `<form>` and runs `evidenceSubmissionSchema.safeParse({ title, sourceUrl })` in `handleSubmit`. Because `noUncheckedIndexedAccess` is enabled in `tsconfig.base.json`, `parsed.error.issues[0]?.message ?? 'Invalid submission'` safely handles optional array access without runtime exceptions.
- **Verified Behavior:** In `packages/web/src/__tests__/submission.test.ts`, both `http://insecure.example.com/file` and `javascript:alert(1)` fail validation, while whitespace around valid `title` values is trimmed.

### 3.2 Cryptographic & XSS Guardrails
- **Observed Implementation:** `packages/api/src/security.ts` guards `timingSafeEqual` with a `Buffer` length check so unequal token lengths return `false` deterministically instead of throwing `RangeError`, and `sessionRequestSchema` enforces a UUID `userId`, a minimum 32-character `csrfToken`, and a trimmed `comment` between 1 and 1000 characters.
- **Verified Behavior:** `packages/api/src/__tests__/security.test.ts` passes all 3 assertions covering `<script>alert("xss")</script>` escaping, equal/unequal length token comparisons, and structured `ErrorSpanEvent` creation.

### 3.3 Accessibility & Headless E2E Verification
- **Observed Implementation:** `packages/web/src/App.tsx` binds inputs via `useId()`, surfaces validation errors in `<p role="alert">`, and tracks item verification state via `<button type="button" aria-pressed={item.verified} aria-label={...}>`.
- **Verified Behavior:** `e2e/core-flow.spec.ts` verifies in headless Chromium that submitting `http://not-https.example.com` triggers the `role="alert"` text `"Only HTTPS URLs are permitted"`, submitting `https://cdn.example.com/clip-02.png` renders the heading `"Tournament Clip 02"`, and clicking `"Verify Tournament Clip 02"` toggles `aria-pressed` from `"false"` to `"true"`.

## 4. Observed Gate Execution Summary

Running `npm run verify:all` verified all 4 automated quality gates:
- **Gate 1 (`npm run typecheck`):** Passed with 0 errors across `packages/web/tsconfig.json` and `packages/api/tsconfig.json`.
- **Gate 2 (`npm run lint`):** Passed with 0 errors across the repository.
- **Gate 3 (`npm run test:unit`):** Passed 2 test files / 5 total tests (`submission.test.ts`: 2 passed; `security.test.ts`: 3 passed).
- **Gate 4 (`npm run test:e2e`):** Passed 1 Playwright Chromium test (`e2e/core-flow.spec.ts`).

## 5. Residual Risks & Recommended Hardening

1. **Unwired API Runtime Transport:** `packages/api/src/security.ts` and `packages/api/src/telemetry.ts` currently export library primitives tested in isolation; there is no live HTTP server route yet. When adding an HTTP endpoint, wire `sessionRequestSchema`, `verifyTokenConstantTime`, `sanitizeTextAgainstXss`, and `captureStructuredErrorSpan` into the request handler and add an integration test.
2. **Untested `sessionRequestSchema` Cases:** `packages/api/src/__tests__/security.test.ts` tests `sanitizeTextAgainstXss`, `verifyTokenConstantTime`, and `captureStructuredErrorSpan`, but does not yet assert `sessionRequestSchema` failure cases (invalid UUID, short CSRF token, empty/overlong comment).
3. **Ephemeral Client State & ID Generation:** `packages/web/src/App.tsx` stores items in React `useState` using `item-${Date.now()}` IDs; rapid programmatic submissions within the same millisecond could collide, and data resets on reload.
4. **Telemetry Secret Redaction:** `captureStructuredErrorSpan` records `err.message` directly; if upstream errors embed sensitive tokens or connection strings, add a redaction pass before exporting spans.
5. **Pre-existing Non-English Source Comments:** Existing inline comments in `packages/api/src/security.ts` and `e2e/core-flow.spec.ts` contain non-English text and should be translated if an English-only source-code policy is enforced.
