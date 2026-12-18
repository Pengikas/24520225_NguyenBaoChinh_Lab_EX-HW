# AGENTS.md — Root Project Contract (AAIF Standard)

This repository follows the **Linux Foundation AAIF `AGENTS.md` directive** to establish deterministic context boundaries for AI coding agents (GitHub Copilot, Codex, Gemini CLI, Cursor, Windsurf) and eliminate DORA's Verification Tax & Instability Tax.

## 1. Monorepo Scoping Hierarchy
- Localized `AGENTS.md` files inside `packages/*` take precedence over this root file when working inside those directories.
- Root rules remain mandatory unless explicitly narrowed by a sub-package `AGENTS.md`.

## 2. Environment Setup
- Runtime: Node.js >= 20 LTS, npm workspaces.
- Install dependencies: `npm ci` (or `npm install` locally).
- Install headless browser for E2E: `npx playwright install chromium`.
- Never commit `.env` or `.env.local` files; store all credentials in environment variables.

## 3. Mandatory Verification Commands (4 Quality Gates)
Every change MUST pass all 4 automated quality gates before opening or merging a PR:
1. **Static Type Checking:** `npm run typecheck` (`tsc --noEmit` — zero errors)
2. **Linting & Security:** `npm run lint` (`eslint .` — zero errors)
3. **Vitest Unit Suite:** `npm run test:unit` (bug-reproduction unit tests required for every fix)
4. **Playwright E2E Suite:** `npm run test:e2e` (headless browser verification across core flows)
- Run all gates together: `npm run verify:all`

## 4. Code Style & Strict Engineering Rules
- TypeScript `strict: true` is mandatory; `@typescript-eslint/no-explicit-any` is an error.
- Validate all external/untrusted payloads at runtime using **Zod**.
- Avoid "vibe coding": every AI-generated change must be audited and backed by deterministic tests.

## 5. Boundary Restrictions
- NEVER use `eval`, `new Function`, or untyped `any` casts.
- NEVER hardcode API keys, database URLs, or session secrets in source files.
- NEVER bypass CI checks or weaken ESLint/TypeScript rules to make a build pass.

## 6. PR Guidelines
- Follow Conventional Commits (`feat:`, `fix:`, `test:`, `ci:`, `docs:`, `chore:`).
- For every bug fix, include a **bug-reproduction unit test** that fails before the fix and passes after.
- Complete all items in `.github/pull_request_template.md`.
