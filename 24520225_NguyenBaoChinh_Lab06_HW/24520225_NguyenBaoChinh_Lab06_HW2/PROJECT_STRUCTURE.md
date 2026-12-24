# Project Structure — Lab 06 Homework 2 (`24520225_NguyenBaoChinh_Lab06_HW2`)

## 1. Project Overview

Standalone TypeScript strict repository for **Lab 06 — Homework 2: Custom Web-Dev MCP Server & QA Agent (`MCP 2026-07-28`)**, implementing:
1. **Typed MCP Server (`src/mcp/createServer.ts`)**: Registers three Zod-validated Model Context Protocol tools via `@modelcontextprotocol/sdk`:
   - `scan_env_secrets` (**READ-ONLY**): TypeScript Compiler API AST scanner, regex secret-pattern matcher, and `.env` / `.gitignore` hygiene checker that masks every detected preview value.
   - `audit_wcag_route` (**READ-ONLY**): Headless Playwright Chromium auditor that captures the Accessibility Tree (`ariaSnapshot`) and evaluates WCAG 2.2 AA rules against live DOM nodes and computed styles.
   - `propose_a11y_patch` (**`[MUTATING]`**): Generates a standard Unified Diff via `diff.createTwoFilesPatch`, stages it as `PENDING_USER_APPROVAL` (`applied: false`), and performs zero disk writes until explicit human approval.
2. **Dual Secure MCP Transports (`src/mcp/stdio.ts`, `src/mcp/httpServer.ts`)**:
   - **`stdio`**: Logs exclusively to `process.stderr` via `logStderr()` so `stdout` stays strictly reserved for JSON-RPC frames.
   - **Streamable HTTP (`POST /mcp`)**: Binds exclusively to `127.0.0.1:4100` and enforces `validateLoopbackOrigin`, rejecting non-loopback `Origin` headers with **HTTP `403 Forbidden`**.
3. **Bounded QA Agent & HITL Interfaces (`src/agent/toolLoopAgent.ts`, `src/agent/runQaAgent.ts`, `public/index.html`)**:
   - `ToolLoopAgent` enforces bounded autonomous execution via `stopWhen: isStepCount(15)` and gates mutations behind `toolApproval: { propose_a11y_patch: 'user-approval' }`.
   - Includes both an interactive terminal runner (`runQaAgent.ts`) and a dark-theme Web QA Agent Console (`public/index.html`) displaying live execution traces and an Approve/Reject gate.
4. **Automated Governance Verifier (`src/verify/verifyAll.ts`)**: Verifies secret scanning, HTTP `403` foreign-origin rejection, step-15 loop termination, Playwright WCAG audit + HITL rejection (0 disk mutations), and `stdio` `stderr`-only logging in a single command (`npm run verify`).

---

## 2. Tech Stack & Installed Versions

**Environment**: Node.js `v24.18.0`, npm `11.16.0`, git `2.56.0`.

### Dependencies (`package.json`)
| Component | Declared / Installed Version | Notes |
| :--- | :--- | :--- |
| MCP SDK | `@modelcontextprotocol/sdk` (`^1.12.1` / `1.32.3`) | `McpServer`, `StdioServerTransport`, `StreamableHTTPServerTransport` |
| Unified Diff Generator | `diff` (`^7.0.0` / `7.0.0`) | `createTwoFilesPatch` for `propose_a11y_patch` |
| HTTP Framework | `express` (`^5.1.0` / `5.3.0`) | Express 5 hosting `/mcp`, `/demo/flawed`, `/api/*`, and `public/` |
| Browser Automation | `playwright` (`^1.51.1` / `1.66.1`) | Headless Chromium Accessibility Tree (`ariaSnapshot`) & DOM auditing |
| TypeScript Compiler API | `typescript` (`^5.8.2` / `5.9.3`) | Strict type checking + AST scanning in `scanEnvSecrets.ts` |
| Schema Validation | `zod` (`^3.24.2` / `3.25.76`) | Typed input schemas for all 3 MCP tools |

### DevDependencies (`package.json`)
| Component | Declared / Installed Version | Notes |
| :--- | :--- | :--- |
| Diff Types | `@types/diff` (`^7.0.2` / `7.0.2`) | Type definitions for `diff` |
| Express Types | `@types/express` (`^5.0.1` / `5.0.6`) | Type definitions for Express 5 |
| Node Types | `@types/node` (`^22.14.0` / `22.20.8`) | Node.js 22 runtime type definitions |
| TypeScript Runner | `tsx` (`^4.19.3` / `4.23.16`) | Executes `mcp:stdio`, `mcp:http`, `agent:cli`, and `verify` scripts |

---

## 3. Actual Directory Tree

```text
24520225_NguyenBaoChinh_Lab06_HW2/
├── AGENTS.md                                      # Mandatory agent safety & governance contract at repo root
├── .gitignore                                     # Ignores node_modules/, dist/, .env, .env.local, *.log, .DS_Store
├── package.json                                   # ESM manifest & npm scripts (build, typecheck, mcp:*, agent:cli, verify)
├── package-lock.json                              # Locked dependency tree
├── tsconfig.json                                  # Strict TypeScript config (ES2022, NodeNext, noUncheckedIndexedAccess)
├── PROJECT_STRUCTURE.md                           # Architecture, tech stack, directory tree, symbols & endpoint map
├── project-rules.md                               # Mandatory TS strict, MCP governance, transport & WCAG rules
├── AI_FAILURE_AUDIT.md                            # Audit of observed/fixed AI & runtime failure modes + residual risks
├── TASK_DECOMPOSITION.md                          # Phase-by-phase WBS & requirements traceability matrix
├── demo-fixtures/
│   ├── flawed-card.html                           # Intentional WCAG 2.2 AA violations fixture (served at /demo/flawed)
│   └── sample-config.ts                           # Synthetic non-functional placeholder secrets for AST/regex testing
├── public/
│   └── index.html                                 # Web QA Agent Console UI with HITL Approval Gate & live trace viewer
├── src/
│   ├── utils/
│   │   └── logger.ts                              # stderr-only structured logger (never writes to process.stdout)
│   ├── tools/
│   │   ├── scanEnvSecrets.ts                      # Tool 1: TS AST + regex + .env / .gitignore hygiene scanner
│   │   ├── auditWcagRoute.ts                      # Tool 2: Playwright ARIA snapshot + WCAG 2.2 AA rule auditor
│   │   └── proposeA11yPatch.ts                    # Tool 3 [MUTATING]: Unified Diff generator + HITL proposal store
│   ├── mcp/
│   │   ├── createServer.ts                        # Registers all 3 typed Zod MCP tools on McpServer
│   │   ├── stdio.ts                               # StdioServerTransport entrypoint (stderr-only logs)
│   │   └── httpServer.ts                          # Streamable HTTP /mcp + 127.0.0.1 Origin Guard + QA Console API
│   ├── agent/
│   │   ├── toolLoopAgent.ts                       # ToolLoopAgent controller with isStepCount(15) & user-approval gate
│   │   └── runQaAgent.ts                          # Interactive CLI runner prompting developer yes/no before disk writes
│   └── verify/
│       └── verifyAll.ts                           # Automated governance & security test suite (5 PASS assertions)
└── evidence/
    ├── 01_verify_and_typecheck.png                # Terminal proof: npm run typecheck & npm run verify (5/5 PASS)
    ├── 02_scan_env_secrets_ast_regex.png          # UI proof: AST + REGEX + ENV_HYGIENE masked findings & .env check
    ├── 03_audit_wcag_playwright_aria_tree.png     # UI proof: 7 WCAG 2.2 AA violations & Playwright ariaTreeSnapshot
    ├── 04_hitl_approval_gate_pending_diff.png     # UI proof: PENDING_USER_APPROVAL (applied: false) + Unified Diff
    ├── 05_hitl_approved_and_reaudit_pass.png      # UI proof: APPROVED_AND_APPLIED + re-audit (0 violations, passed: true)
    ├── 06_bounded_execution_step15.png            # UI proof: stopWhen: isStepCount(15) -> STEP_LIMIT_REACHED
    └── 07_http_403_origin_and_agents_md.png       # Terminal proof: curl evil Origin -> HTTP 403, AGENTS.md & git log
```

Ignored local runtime/build paths not committed to Git: `node_modules/`, `dist/`, and local synthetic `.env` (`SYNTHETIC_DEMO_API_TOKEN=demo_local_uncommitted_env_secret_2026`).

---

## 4. Detailed File & Symbol Breakdown

### Root Governance & Configuration
- `AGENTS.md`: Root-level contract documenting the 3 registered MCP tools, `stopWhen: isStepCount(15)`, `toolApproval: { propose_a11y_patch: 'user-approval' }`, `stdio`/`http` transport security rules, and verification commands.
- `package.json`: `"type": "module"` manifest defining `build` (`tsc -p tsconfig.json`), `typecheck` (`tsc --noEmit -p tsconfig.json`), `mcp:stdio` (`tsx src/mcp/stdio.ts`), `mcp:http` (`tsx src/mcp/httpServer.ts`), `agent:cli` (`tsx src/agent/runQaAgent.ts`), and `verify` (`tsx src/verify/verifyAll.ts`).
- `tsconfig.json`: Strict compiler config targeting `ES2022` with `module: "NodeNext"`, `moduleResolution: "NodeNext"`, `strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true`, `outDir: "./dist"`, and `rootDir: "./src"`.
- `.gitignore`: Excludes `node_modules/`, `dist/`, `.env`, `.env.local`, `*.log`, and `.DS_Store`.

### Demo Fixtures (`demo-fixtures/`)
- `sample-config.ts`: Exports `demoUnsafeConfig` with synthetic placeholder values (`googleMapsKey`, `awsAccessKey`, `hardcodedBearerSecret`, and local `apiEndpoint`) for testing `scan_env_secrets`.
- `flawed-card.html`: Minimal HTML page intentionally containing 7 WCAG 2.2 AA violations (missing `html[lang]`, missing `<main>`, missing `img[alt]`, clickable `<div onclick>`, icon-only `<button>`, unlabeled `<input>`, and low-contrast `<p>`). Restored via `git checkout -- demo-fixtures/flawed-card.html` after approval demos.

### Utilities (`src/utils/`)
- `logger.ts`: Exports `LogLevel` (`'INFO' | 'WARN' | 'ERROR' | 'DEBUG'`) and `logStderr(level, scope, message, meta?)`, writing formatted ISO-timestamped JSON-suffixed lines exclusively to `process.stderr`.

### MCP Tools (`src/tools/`)
- `scanEnvSecrets.ts`:
  - Schemas & Types: `ScanEnvSecretsInputSchema` (`targetDir`, `includeEnvCheck`), `ScanEnvSecretsInput`, `SecretFinding` (`detector: 'AST' | 'REGEX' | 'ENV_HYGIENE'`), `ScanEnvSecretsResult`.
  - Internals: `SECRET_PATTERNS` (AWS, Google/Firebase, Stripe/Provider, GitHub PAT, PEM private key, JWT), `SENSITIVE_IDENTIFIER_RE`, `maskSecret()`, `collectFiles()`, `scanFileWithAst()` (using `ts.createSourceFile` and AST traversal over `PropertyAssignment` & `VariableDeclaration`), `scanFileWithRegex()`, `detectUncommittedEnvFiles()` (reads `.gitignore` and slices `git status --porcelain --ignored` lines at index `3` before trimming).
  - Exported Runner: `runScanEnvSecrets(rawInput)`. Skips `scanEnvSecrets.ts` itself to avoid self-matching regex definitions and deduplicates findings per `file:line:maskedPreview:detector`.
- `auditWcagRoute.ts`:
  - Schemas & Types: `AuditWcagRouteInputSchema` (`url`, `waitMs`), `AuditWcagRouteInput`, `WcagViolation`, `AuditWcagRouteResult`.
  - Exported Runner: `runAuditWcagRoute(rawInput)`. Launches headless Chromium, navigates with `waitUntil: 'domcontentloaded'`, captures `page.locator('body').ariaSnapshot()`, evaluates 7 WCAG rule groups (`html-missing-lang`, `missing-main-landmark`, `img-missing-alt`, `non-semantic-clickable`, `button-missing-accessible-name`, `input-missing-label`, and inline RGB/luminance `low-contrast-text` < 4.5:1), and guarantees `browser.close()` in `finally`.
- `proposeA11yPatch.ts`:
  - Schemas & Types: `ProposeA11yPatchInputSchema` (`filePath`, `violationsSummary`), `ProposeA11yPatchInput`, `PatchProposal` (`PENDING_USER_APPROVAL | APPROVED_AND_APPLIED | REJECTED`).
  - Internals: In-memory `pendingProposals` `Map<string, PatchProposal>` and `generateAccessibleContent()` applying 7 HTML/CSS accessibility remediations.
  - Exported Functions: `createA11yPatchProposal(rawInput)` (validates path containment via `path.relative(process.cwd(), absPath)`, computes Unified Diff with `createTwoFilesPatch`, never mutates disk), `resolvePatchProposal(proposalId, decision)` (writes file only on `'approve'`), and `listPatchProposals()`.

### MCP Server & Transports (`src/mcp/`)
- `createServer.ts`: Exports `createWebDevMcpServer()`, instantiating `McpServer` (`webdev-qa-mcp-server@1.0.0`) and registering `scan_env_secrets`, `audit_wcag_route`, and `propose_a11y_patch` via `server.tool(...)` with Zod `.shape` schemas and `logStderr` tracing.
- `stdio.ts`: Connects `createWebDevMcpServer()` to `StdioServerTransport`; emits startup and fatal errors solely via `logStderr()`.
- `httpServer.ts`:
  - Constants: `HOST = '127.0.0.1'`, `PORT = Number(process.env.PORT || 4100)`.
  - Exports `validateLoopbackOrigin(req, res, next)` (allows absent `Origin` for local CLI calls, permits `127.0.0.1`/`localhost` with CORS headers, rejects foreign/malformed origins with HTTP `403 FORBIDDEN_ORIGIN` / `INVALID_ORIGIN`) and `createHttpApp()` (registers `/demo/flawed`, static `public/`, `POST /mcp`, `/api/*` endpoints, and Express 5 JSON error middleware).
  - Space-safe entrypoint guard using `pathToFileURL(path.resolve(process.argv[1]!)).href`.

### QA Agent & Web Console (`src/agent/`, `public/`)
- `toolLoopAgent.ts`: Exports `ApprovalMode`, `StopCondition`, `isStepCount(maxSteps)`, `AgentStepRecord`, `ToolLoopAgentConfig`, `QaRunRequest`, `QaRunReport`, and `ToolLoopAgent` (`runQaWorkflow()`). Supports normal 3-step QA flow (with `approve`/`reject`/`defer` HITL branching) and `simulateInfiniteSteps: true` to prove deterministic halt at step `15`.
- `runQaAgent.ts`: Interactive `readline/promises` CLI runner defaulting to `http://127.0.0.1:4100/demo/flawed` and `demo-fixtures/flawed-card.html`, printing the Unified Diff and prompting `yes/no`.
- `public/index.html`: Accessible dark-theme dashboard displaying governance badges (`stopWhen: isStepCount(15)`, `propose_a11y_patch: user-approval`), orchestrator controls (`#btn-run-agent`, `#btn-test-step15`, `#btn-scan-only`, `#btn-audit-only`), yellow `#approval-gate` (`aria-live="polite"`) with `#btn-approve`/`#btn-reject`, and live JSON output (`#output`).

### Automated Verification (`src/verify/`)
- `verifyAll.ts`: Executes 5 automated assertions:
  1. `scan_env_secrets` scans project files and finds masked secrets (`findingsCount >= 3`).
  2. Streamable HTTP `/mcp` on an ephemeral `127.0.0.1` port rejects `Origin: https://evil.example` with HTTP `403`.
  3. `ToolLoopAgent` with `simulateInfiniteSteps: true` stops strictly at `stepsExecuted === 15` (`STEP_LIMIT_REACHED`).
  4. Full Playwright WCAG audit + HITL `'reject'` produces a valid Unified Diff (`@@`) and leaves `demo-fixtures/flawed-card.html` byte-for-byte unchanged.
  5. Spawns local `./node_modules/.bin/tsx src/mcp/stdio.ts`, waits for stderr connection log (with 8s fallback timeout), kills with `SIGTERM`, and asserts `stdoutBuf.trim() === ''` and `stderrBuf.includes('[MCP:Stdio]')`.

---

## 5. MCP Tool Registry & Streamable HTTP Endpoint Summary

### Registered Typed MCP Tools (`src/mcp/createServer.ts`)
| Tool Name | Access Mode | Approval Policy | Zod Input Schema | Handler |
| :--- | :---: | :---: | :--- | :--- |
| `scan_env_secrets` | **READ-ONLY** | `auto` | `ScanEnvSecretsInputSchema` | `runScanEnvSecrets` |
| `audit_wcag_route` | **READ-ONLY** | `auto` | `AuditWcagRouteInputSchema` | `runAuditWcagRoute` |
| `propose_a11y_patch` | **`[MUTATING]`** | **`'user-approval'`** | `ProposeA11yPatchInputSchema` | `createA11yPatchProposal` |

### Streamable HTTP & QA Console Endpoints (`127.0.0.1:4100`)
| Method & Path | Origin Guard | Purpose |
| :--- | :---: | :--- |
| `GET /demo/flawed` | No (fixture) | Serves `demo-fixtures/flawed-card.html` for live Playwright auditing |
| `GET /` | No (static UI) | Serves `public/index.html` Web QA Agent Console |
| `POST /mcp` | `validateLoopbackOrigin` (`403`) | Stateless Streamable HTTP MCP JSON-RPC endpoint (`StreamableHTTPServerTransport`) |
| `GET /api/governance` | `validateLoopbackOrigin` (`403`) | Returns protocol version, bound host/port, tool policies, and pending proposals |
| `POST /api/tools/scan-secrets` | `validateLoopbackOrigin` (`403`) | Runs Tool 1 (`scan_env_secrets`) with `includeEnvCheck: true` |
| `POST /api/tools/audit-wcag` | `validateLoopbackOrigin` (`403`) | Runs Tool 2 (`audit_wcag_route`) against requested route URL |
| `POST /api/agent/run` | `validateLoopbackOrigin` (`403`) | Runs `ToolLoopAgent` (`isStepCount(15)`, `'user-approval'`, optional `simulateInfiniteSteps`) |
| `POST /api/patches/:proposalId/decision` | `validateLoopbackOrigin` (`403`) | Applies (`approve`) or discards (`reject`) a staged patch proposal |
