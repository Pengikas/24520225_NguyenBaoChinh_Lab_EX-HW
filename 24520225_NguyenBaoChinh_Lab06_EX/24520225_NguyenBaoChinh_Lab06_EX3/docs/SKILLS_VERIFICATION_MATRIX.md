# Exercise 3.2 — 2026 High-Verification Engineering Matrix

Countering the "Vibe Coding" Trap (69.3% plausible-but-incorrect AI code, Stack Overflow 2026) and entry-level hiring contraction (-19%, Stanford 2026) through verifiable engineering proofs in this repository:

| # | 2026 Job-Winning Differentiator | Verifiable Proof in This Repo |
| :- | :--- | :--- |
| 1 | **Strict Typing & Runtime Schemas** | `tsconfig.base.json` (`strict: true`) + Zod schemas in `packages/web/src/schemas/submission.schema.ts` & `packages/api/src/security.ts` |
| 2 | **Modern Component Architectures** | React 19 (`createRoot`) + Vite in `packages/web/` with clean separation of schema vs UI |
| 3 | **Robust Backend & Security** | XSS escaping, constant-time CSRF verification (`timingSafeEqual`), Zod boundary guards in `packages/api/src/security.ts` |
| 4 | **Automated CI/CD & Observability** | 4-Gate `.github/workflows/ci.yml` (`tsc`, `ESLint`, `Vitest`, `Playwright`) + structured error tracing in `packages/api/src/telemetry.ts` |
| 5 | **AI Verification Discipline** | Scoped `AGENTS.md` contracts + bug-reproduction unit tests + `.github/pull_request_template.md` |
| 6 | **MCP Tooling & Accessibility** | WCAG 2.2 AA controls (`<button>`, `aria-pressed`, `aria-label`, `useId()`) verified automatically by Playwright E2E |
