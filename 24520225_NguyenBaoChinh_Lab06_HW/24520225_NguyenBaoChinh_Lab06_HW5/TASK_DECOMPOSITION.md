# Task Decomposition — Lab 06 Homework 2 (`24520225_NguyenBaoChinh_Lab06_HW2`)

Detailed Work Breakdown Structure (WBS) for **Custom Web-Dev MCP Server & QA Agent (`MCP 2026-07-28`)**, tracing project initialization, tool implementation, transport security, bounded HITL orchestration, automated verification, evidence capture, and engineering documentation to exact local Git commits on `main`.

---

## 1. Phase Overview

| Phase | Scope | Git Commit(s) | Status |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Initialize repository, strict TypeScript config, `stderr`-only logger, and root `AGENTS.md` | `ba149fb` | Done |
| **Phase 1** | Create safe demo fixtures and Tool 1 (`scan_env_secrets` — TS AST + regex + `.env` hygiene) | `ec0ff03` | Done |
| **Phase 2** | Implement Tool 2 (`audit_wcag_route` — Playwright ARIA Tree) and Tool 3 (`propose_a11y_patch` `[MUTATING]`) | `8ded108` | Done |
| **Phase 3** | Register MCP server, add `stdio` & Streamable HTTP (`127.0.0.1` Origin Guard), `ToolLoopAgent`, CLI runner & Web QA Console UI | `ef86d7f` | Done |
| **Phase 4** | Add automated verification suite (`verifyAll.ts`), fix `page.evaluate` `__name` error, install deps & lockfile | `a396ed6` | Done |
| **Phase 5** | Capture all 7 UI & terminal evidence screenshots into `evidence/` | `1202ac0` | Done |
| **Phase 6** | Author English engineering documentation (`PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md`) | `c6292ba`, `aae16d3`, `981738a`, *(this commit)* | Done |

---

## 2. Detailed Task Breakdown

### Phase 0 — Repository Setup, Strict TS, `stderr` Logger & `AGENTS.md` (`ba149fb`)
- **Task 0.1 — Directory & Hygiene Scaffolding**: Created `src/{utils,tools,mcp,agent,verify}`, `demo-fixtures/`, `public/`, `evidence/`, and `.gitignore` (excluding `node_modules/`, `dist/`, `.env`, `.env.local`, `*.log`, `.DS_Store`).
- **Task 0.2 — Package & Strict TypeScript Config**: Created ESM `package.json` (`build`, `typecheck`, `mcp:stdio`, `mcp:http`, `agent:cli`, `verify`) and `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true`, `NodeNext`).
- **Task 0.3 — `stderr`-Only Logger (`src/utils/logger.ts`)**: Implemented `logStderr()` writing structured ISO-timestamped diagnostics exclusively to `process.stderr` so MCP `stdio` `stdout` remains pure JSON-RPC.
- **Task 0.4 — Root Governance Contract (`AGENTS.md`)**: Documented the 3 registered MCP tools, `stopWhen: isStepCount(15)`, `toolApproval: { propose_a11y_patch: 'user-approval' }`, `stdio`/`http` transport security rules, and verification commands.

### Phase 1 — Demo Fixtures & Tool 1 (`scan_env_secrets`) (`ec0ff03`)
- **Task 1.1 — Safe Demo Fixtures (`demo-fixtures/`)**:
  - `sample-config.ts`: Synthetic non-functional placeholder tokens (`googleMapsKey`, `awsAccessKey`, `hardcodedBearerSecret`).
  - `flawed-card.html`: Minimal HTML card exhibiting 7 WCAG 2.2 AA violations.
- **Task 1.2 — Tool 1 Scanner (`src/tools/scanEnvSecrets.ts`)**: Implemented `ScanEnvSecretsInputSchema` and `runScanEnvSecrets()` combining:
  - TypeScript Compiler API AST inspection (`scanFileWithAst`) over `PropertyAssignment` and `VariableDeclaration` string literals.
  - Regex pattern matching (`scanFileWithRegex`) across 6 secret signatures.
  - `.gitignore` and `git status --porcelain --ignored` `.env` hygiene detection (`detectUncommittedEnvFiles`, slicing at index `3` before trimming).
  - Mandatory `maskSecret()` redaction and deduplication; self-skips `scanEnvSecrets.ts`.

### Phase 2 — Tool 2 (`audit_wcag_route`) & Tool 3 (`propose_a11y_patch` `[MUTATING]`) (`8ded108`)
- **Task 2.1 — Tool 2 Playwright Auditor (`src/tools/auditWcagRoute.ts`)**: Implemented `AuditWcagRouteInputSchema` and `runAuditWcagRoute()` using headless Chromium to capture `page.locator('body').ariaSnapshot()` and inspect 7 WCAG 2.2 AA criteria (`html[lang]`, `<main>`, `img[alt]`, clickable `<div>`/`<span>`, icon-only `<button>`, unlabeled `<input>`, and paragraph contrast >= `4.5:1`).
- **Task 2.2 — Tool 3 HITL Patch Proposal (`src/tools/proposeA11yPatch.ts`)**: Implemented `ProposeA11yPatchInputSchema`, `createA11yPatchProposal()`, `resolvePatchProposal()`, and `listPatchProposals()` with:
  - Canonical `path.relative(process.cwd(), absPath)` traversal containment.
  - Unified Diff generation via `diff.createTwoFilesPatch`.
  - In-memory `pendingProposals` staging (`status: 'PENDING_USER_APPROVAL'`, `applied: false`) with zero disk mutation until explicit `'approve'`.
  - Public views omitting `patchedContent` and `absolutePath`.

### Phase 3 — MCP Server, Secure Transports, `ToolLoopAgent` & QA Console UI (`ef86d7f`)
- **Task 3.1 — MCP Tool Registration (`src/mcp/createServer.ts`)**: Built `createWebDevMcpServer()` registering `scan_env_secrets`, `audit_wcag_route`, and `propose_a11y_patch` with Zod `.shape` contracts and `logStderr` tracing.
- **Task 3.2 — `stdio` Transport (`src/mcp/stdio.ts`)**: Wired `StdioServerTransport` with 100% `stderr` diagnostic logging.
- **Task 3.3 — Streamable HTTP Transport & Origin Guard (`src/mcp/httpServer.ts`)**: Bound Express 5 exclusively to `127.0.0.1:4100`, enforced `validateLoopbackOrigin` (HTTP `403 FORBIDDEN_ORIGIN` / `INVALID_ORIGIN` for non-loopback origins) on `/mcp` and `/api/*`, added space-safe `pathToFileURL` entrypoint guard and JSON error middleware, and served `/demo/flawed` and `public/`.
- **Task 3.4 — Bounded QA Agent & Runners (`src/agent/`, `public/`)**:
  - `src/agent/toolLoopAgent.ts`: Implemented `isStepCount(15)`, `ToolLoopAgent`, `runQaWorkflow()` (3-step QA flow + `approve`/`reject`/`defer` HITL branching + `simulateInfiniteSteps` bound probe).
  - `src/agent/runQaAgent.ts`: Interactive terminal HITL runner prompting `yes/no` after displaying the Unified Diff.
  - `public/index.html`: Dark-theme Web QA Agent Console UI with governance pills, tool/agent action buttons, `#approval-gate`, and live JSON execution trace viewer.

### Phase 4 — Automated Verification, Dependencies & `page.evaluate` Fix (`a396ed6`)
- **Task 4.1 — Dependency Installation**: Ran `npm install` (generating `package-lock.json`) and verified Playwright Chromium availability.
- **Task 4.2 — Fix `tsx`/`esbuild` `__name` Error (`src/tools/auditWcagRoute.ts`)**: Inlined RGB/luminance/contrast math inside `page.evaluate()` after the initial verify run hit `ReferenceError: __name is not defined`.
- **Task 4.3 — Automated Governance Suite (`src/verify/verifyAll.ts`)**: Implemented 5 passing automated assertions (`scan_env_secrets`, HTTP `403` foreign `Origin`, step-15 termination, Playwright WCAG audit + HITL rejection with 0 disk writes, and flake-free `stdio` `stderr`-only check using local `node_modules/.bin/tsx`).

### Phase 5 — Evidence Collection (`1202ac0`)
- **Task 5.1 — Synthetic Local `.env`**: Created gitignored `.env` (`SYNTHETIC_DEMO_API_TOKEN=demo_local_uncommitted_env_secret_2026`) so `.env` hygiene detection and `uncommittedEnvFiles: [".env"]` are demonstrated cleanly.
- **Task 5.2 — Capture 7 Evidence Screenshots (`evidence/`)**:
  - `01_verify_and_typecheck.png` — `npm run typecheck` (0 errors) and `npm run verify` (5/5 PASS).
  - `02_scan_env_secrets_ast_regex.png` — `AST`, `REGEX`, and `ENV_HYGIENE` masked findings (`demo****2026`, `AKIA****MPLE`, `sk_t****3210`) + `uncommittedEnvFiles: [".env"]`.
  - `03_audit_wcag_playwright_aria_tree.png` — 7 WCAG 2.2 AA violations + Playwright `ariaTreeSnapshot` on `/demo/flawed`.
  - `04_hitl_approval_gate_pending_diff.png` — `PENDING_USER_APPROVAL (applied: false)` + Unified Diff before disk mutation.
  - `05_hitl_approved_and_reaudit_pass.png` — `APPROVED_AND_APPLIED (applied: true)` + re-audit showing `violationCount: 0`, `passed: true`.
  - `06_bounded_execution_step15.png` — `stepsExecuted: 15`, `terminatedReason: "STEP_LIMIT_REACHED"`.
  - `07_http_403_origin_and_agents_md.png` — `curl` `Origin: https://evil.example` -> `HTTP/1.1 403 Forbidden`, `AGENTS.md`, and `git log --oneline`.
- **Task 5.3 — Fixture Cleanup**: Restored `demo-fixtures/flawed-card.html` via `git checkout -- demo-fixtures/flawed-card.html` and re-ran `npm run typecheck && npm run verify` (5/5 PASS).

### Phase 6 — Engineering Documentation (`c6292ba`, `aae16d3`, `981738a`, *this commit*)
- **Task 6.1 — `PROJECT_STRUCTURE.md` (`c6292ba`)**: Documented architecture, installed dependency versions, directory tree, symbols, MCP tool registry, and Streamable HTTP endpoints.
- **Task 6.2 — `project-rules.md` (`aae16d3`)**: Codified mandatory rules across TS Strict/ESM, MCP tool registration & secret redaction, `isStepCount(15)`, HITL approval, transport security, Playwright `page.evaluate`, and Git hygiene.
- **Task 6.3 — `AI_FAILURE_AUDIT.md` (`981738a`)**: Audited `AF-01`–`AF-08` (observed fixes, verified mitigations, and fixture regex edge case) and `AF-09` (residual production hardening risks).
- **Task 6.4 — `TASK_DECOMPOSITION.md` *(this commit)***: Recorded phase-by-phase WBS and full requirements traceability matrix tied to exact commit hashes and evidence PNGs.

---

## 3. Requirements Traceability Matrix

| # | Homework 2 Requirement | Task ID | Key File(s) & Symbol(s) | Evidence | Commit(s) |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | Tool 1: `scan_env_secrets` (Read-only AST + Regex + uncommitted `.env`) | Task 1.1, 1.2 | `src/tools/scanEnvSecrets.ts` (`runScanEnvSecrets`, `scanFileWithAst`, `detectUncommittedEnvFiles`, `maskSecret`), `demo-fixtures/sample-config.ts` | `evidence/01_verify_and_typecheck.png`, `evidence/02_scan_env_secrets_ast_regex.png` | `ec0ff03` |
| 2 | Tool 2: `audit_wcag_route` (Playwright Accessibility Tree WCAG 2.2 AA) | Task 2.1, 4.2 | `src/tools/auditWcagRoute.ts` (`runAuditWcagRoute`, `ariaSnapshot`), `demo-fixtures/flawed-card.html` | `evidence/03_audit_wcag_playwright_aria_tree.png`, `evidence/05_hitl_approved_and_reaudit_pass.png` | `8ded108`, `a396ed6` |
| 3 | Tool 3: `propose_a11y_patch` `[MUTATING]` (Unified Diff + strict HITL gate) | Task 2.2 | `src/tools/proposeA11yPatch.ts` (`createA11yPatchProposal`, `resolvePatchProposal`, `createTwoFilesPatch`) | `evidence/04_hitl_approval_gate_pending_diff.png`, `evidence/05_hitl_approved_and_reaudit_pass.png` | `8ded108` |
| 4 | Bounded Autonomous Execution (`ToolLoopAgent`, `stopWhen: isStepCount(15)`) | Task 3.4, 4.3 | `src/agent/toolLoopAgent.ts` (`ToolLoopAgent`, `isStepCount(15)`), `src/verify/verifyAll.ts` | `evidence/01_verify_and_typecheck.png`, `evidence/06_bounded_execution_step15.png` | `ef86d7f`, `a396ed6` |
| 5 | Human-in-the-Loop Approval (`toolApproval: { propose_a11y_patch: 'user-approval' }`) | Task 2.2, 3.4, 4.3 | `src/agent/toolLoopAgent.ts`, `src/agent/runQaAgent.ts`, `public/index.html` (`#approval-gate`) | `evidence/01_verify_and_typecheck.png`, `evidence/04_hitl_approval_gate_pending_diff.png`, `evidence/05_hitl_approved_and_reaudit_pass.png` | `8ded108`, `ef86d7f`, `a396ed6` |
| 6 | Transport Security (`stdio` `stderr`-only; Streamable HTTP `127.0.0.1` `Origin` -> `403`) | Task 0.3, 3.2, 3.3, 4.3 | `src/utils/logger.ts` (`logStderr`), `src/mcp/stdio.ts`, `src/mcp/httpServer.ts` (`validateLoopbackOrigin`), `src/verify/verifyAll.ts` | `evidence/01_verify_and_typecheck.png`, `evidence/07_http_403_origin_and_agents_md.png` | `ba149fb`, `ef86d7f`, `a396ed6` |
| 7 | Comprehensive `AGENTS.md` at repository root & local Git history | Task 0.4, 5.2 | `AGENTS.md`, `.gitignore`, `package.json`, `tsconfig.json` | `evidence/07_http_403_origin_and_agents_md.png` | `ba149fb`, `1202ac0` |
| 8 | Engineering Documentation (`PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md`) | Task 6.1–6.4 | Root markdown docs | Repository root | `c6292ba`, `aae16d3`, `981738a`, *(this commit)* |
