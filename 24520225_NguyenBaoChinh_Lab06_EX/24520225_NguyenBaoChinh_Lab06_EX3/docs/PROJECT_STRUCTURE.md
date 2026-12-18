# Project Structure

## 1. Repository Overview

- **Package Name:** `lab06-ex3-verification-monorepo` (`version: 1.0.0`, `private: true`, ESM `"type": "module"`)
- **Workspace Layout:** npm workspaces (`packages/*`) running on Node.js >= 20 LTS
- **Purpose:** Implements Exercise 3.1 (AAIF-compliant `AGENTS.md` hierarchy and 4-Gate Verification CI) and Exercise 3.2 (6 High-Verification Engineering Differentiators across strict TypeScript, Zod runtime schemas, React 19 + WCAG 2.2 AA UI, backend security primitives, and structured error telemetry).

## 2. Directory Tree

```text
24520225_NguyenBaoChinh_Lab06_EX3/
├── .github/
│   ├── pull_request_template.md          # AI verification and 4-gate PR checklist
│   └── workflows/
│       └── ci.yml                        # GitHub Actions 4-Gate CI pipeline
├── .gitignore                            # Ignores build, coverage, test, env, and OS artifacts
├── AGENTS.md                             # Root AAIF engineering contract
├── docs/
│   ├── AI_FAILURE_AUDIT.md               # Audit of AI failure modes and deterministic mitigations
│   ├── PROJECT_STRUCTURE.md              # Architecture and file inventory (this document)
│   ├── SKILLS_VERIFICATION_MATRIX.md     # Mapping of 6 engineering differentiators (Exercise 3.2)
│   ├── TASK_DECOMPOSITION.md             # Atomic task breakdown mapped to commits and gates
│   └── project-rules.md                  # Consolidated strict rules across root and packages
├── e2e/
│   └── core-flow.spec.ts                 # Gate 4: Playwright headless E2E and WCAG 2.2 AA check
├── eslint.config.js                      # Gate 2: ESLint Flat Config with security rules
├── package.json                          # Root workspace definition and verification scripts
├── package-lock.json                     # Deterministic dependency lockfile
├── packages/
│   ├── api/                              # Backend security and observability workspace (@lab06/api)
│   │   ├── AGENTS.md                     # Scoped backend security contract (overrides root)
│   │   ├── package.json                  # Sub-package manifest
│   │   ├── tsconfig.json                 # Node ES2022 TypeScript configuration
│   │   └── src/
│   │       ├── security.ts               # XSS escaping, constant-time token check, Zod guard
│   │       ├── telemetry.ts              # Structured error span builder (OpenTelemetry-style)
│   │       └── __tests__/
│   │           └── security.test.ts      # Gate 3: Security and telemetry unit tests
│   └── web/                              # Frontend React 19 workspace (@lab06/web)
│       ├── AGENTS.md                     # Scoped frontend & WCAG 2.2 AA contract (overrides root)
│       ├── index.html                    # Vite HTML entry document
│       ├── package.json                  # Sub-package manifest with Vite dev/build scripts
│       ├── tsconfig.json                 # Browser DOM + React JSX TypeScript configuration
│       ├── vite.config.ts                # Vite configuration with @vitejs/plugin-react
│       └── src/
│           ├── App.tsx                   # Accessible Evidence Feed form and verification toggle UI
│           ├── main.tsx                  # React 19 createRoot mount with StrictMode
│           ├── schemas/
│           │   └── submission.schema.ts  # Zod runtime validation schema and TypeScript types
│           └── __tests__/
│               └── submission.test.ts    # Gate 3: Schema regression unit tests
├── playwright.config.ts                  # Gate 4: Playwright config managing Vite webServer
├── tsconfig.base.json                    # Shared strict TypeScript compiler options
└── vitest.config.ts                      # Gate 3: Vitest configuration for workspace unit tests
```

## 3. Root Configuration and Governance Files

| File | Responsibility | Key Configuration Details |
| :--- | :--- | :--- |
| `package.json` | Monorepo scripts and npm workspaces | Defines `workspaces: ["packages/*"]` and scripts `dev:web`, `typecheck`, `lint`, `test:unit`, `test:e2e`, `verify:all`. |
| `tsconfig.base.json` | Shared strict compiler baseline | Enables `strict`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`, `noImplicitReturns`, `isolatedModules`, `ES2022` / `ESNext` / `Bundler`. |
| `eslint.config.js` | Gate 2 static analysis and security | Ignores `dist/`, `node_modules/`, `playwright-report/`, `test-results/`; enforces `no-eval`, `no-implied-eval`, `no-new-func`, `no-console` warning, `@typescript-eslint/no-explicit-any`, and `@typescript-eslint/no-unused-vars`. |
| `vitest.config.ts` | Gate 3 unit test runner | Matches `packages/*/src/__tests__/**/*.test.ts` in the `node` test environment. |
| `playwright.config.ts` | Gate 4 browser E2E runner | Targets `./e2e` against `http://127.0.0.1:5173` in headless mode; launches `npm run dev:web` automatically via `webServer`. |
| `.gitignore` | Clean repository tracking | Excludes `node_modules/`, `dist/`, `coverage/`, `playwright-report/`, `test-results/`, `.env`, `.env.local`, `.DS_Store`. |
| `AGENTS.md` | Root AAIF agent contract | Defines monorepo scoping precedence, setup, 4 verification gates, strict TS/Zod style, security boundaries, and PR guidelines. |
| `.github/workflows/ci.yml` | Automated 4-Gate CI pipeline | Runs on `push` and `pull_request` to `main` on `ubuntu-latest` with Node.js 20, executing Gates 1 through 4 sequentially. |
| `.github/pull_request_template.md` | Pull request audit checklist | Requires sign-off on all 4 quality gates, `AGENTS.md` audit compliance, and WCAG 2.2 AA verification. |

## 4. Sub-Package Architecture

### 4.1 Frontend Workspace (`packages/web` / `@lab06/web`)

- **Runtime & Build:** React 19 + React DOM 19 (`createRoot`), Vite, and `@vitejs/plugin-react`, served locally on `http://127.0.0.1:5173` via `npm run dev:web`.
- **Schema Layer (`packages/web/src/schemas/submission.schema.ts`):**
  - `evidenceSubmissionSchema`: Validates `title` (trimmed string, 5 to 120 chars) and `sourceUrl` (trimmed URL restricted to `https://` via `.refine()`).
  - Exports inferred `EvidenceSubmission` type and `VerifiedItem` interface (`id`, `verified`, plus submission fields).
- **UI Layer (`packages/web/src/App.tsx`, `packages/web/src/main.tsx`, `packages/web/index.html`):**
  - Mounts `App` inside `StrictMode` after verifying `#root` exists.
  - Renders a controlled `<form noValidate aria-label="Submit evidence form">` using React `useId()` for `<label htmlFor>` bindings (`Evidence Title`, `HTTPS Source URL`).
  - Parses inputs with `evidenceSubmissionSchema.safeParse(...)`, displaying errors inside a `<p role="alert">` container and resetting inputs on valid submission.
  - Renders evidence items inside `<section aria-label="Evidence items">` with semantic `<button type="button">` toggles exposing dynamic `aria-pressed` and `aria-label` attributes.
- **Scoped Contract & Tests:** `packages/web/AGENTS.md` sets frontend and WCAG 2.2 AA mandates; `packages/web/src/__tests__/submission.test.ts` provides regression coverage for URL protocol rejection and payload trimming.

### 4.2 Backend Security & Observability Workspace (`packages/api` / `@lab06/api`)

- **TypeScript Target (`packages/api/tsconfig.json`):** Extends `tsconfig.base.json` with `ES2022` and `@types/node`.
- **Security Primitives (`packages/api/src/security.ts`):**
  - `sanitizeTextAgainstXss(raw)`: Escapes `&`, `<`, `>`, `"`, and `'` using `HTML_ESCAPE_MAP`.
  - `verifyTokenConstantTime(provided, expected)`: Converts both strings to UTF-8 `Buffer` instances, returns `false` on mismatched byte lengths, and compares equal-length buffers using `crypto.timingSafeEqual`.
  - `sessionRequestSchema` / `SessionRequestPayload`: Zod schema enforcing UUID `userId`, minimum 32-character `csrfToken`, and trimmed `comment` (1 to 1000 chars).
- **Observability Primitives (`packages/api/src/telemetry.ts`):**
  - `ErrorSpanEvent` interface and `captureStructuredErrorSpan(traceId, operation, err)` producing structured JSON-serializable span records for service `@lab06/api` without leaking raw stack traces.
- **Scoped Contract & Tests:** `packages/api/AGENTS.md` mandates Zod validation, XSS/CSRF defenses, and structured error spans; `packages/api/src/__tests__/security.test.ts` verifies XSS escaping, token comparison edge cases, and error span output.

## 5. Verification Data Flow

1. **Static & Lint Gates (Gates 1 & 2):** `npm run typecheck` checks `packages/web/tsconfig.json` and `packages/api/tsconfig.json` with `--noEmit`; `npm run lint` runs `eslint .` across all workspace source and test files.
2. **Unit Regression Gate (Gate 3):** `npm run test:unit` runs Vitest against `packages/web/src/__tests__/submission.test.ts` (2 tests) and `packages/api/src/__tests__/security.test.ts` (3 tests).
3. **Browser E2E Gate (Gate 4):** `npm run test:e2e` starts Vite via `playwright.config.ts` and runs `e2e/core-flow.spec.ts` in headless Chromium, exercising invalid `http://` rejection (`role="alert"`), valid `https://` submission, and `aria-pressed` state toggling (`"false"` to `"true"`).
