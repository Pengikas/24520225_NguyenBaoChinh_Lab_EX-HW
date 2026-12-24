# Project Structure — Lab 06 Homework 5 (`24520225_NguyenBaoChinh_Lab06_HW5`)

## 1. Project Overview

Standalone TypeScript strict repository for **Lab 06 — Homework 5: 3-Tool MCP Dev Agent & Playwright QA (Code Contract)** (`MCP 2026-07-28`), inheriting the Homework 2 foundation (`Express 5`, `Playwright`, `ToolLoopAgent`, `AGENTS.md`) and upgrading it to the **MCP v2 Code Contract** (`mcp-dev-agent-v2@2.0.0`, `server.registerTool(...)`, `annotations.readOnlyHint`, `parseA11ySnapshot`, `structuredContent`, and `THREE_TOOL_PERMISSION_CONTRACT`):

1. **Typed MCP v2 Server (`src/mcp/createServer.ts`, `src/tools/auditWcag.ts`)**: Registers three Zod-validated Model Context Protocol tools via `server.registerTool(...)` with explicit safety annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`) and `structuredContent`:
   - `scan_env_secrets` (**READ-ONLY**, `readOnlyHint: true`, autonomous): TypeScript Compiler API AST scanner, regex secret-pattern matcher, and `.env` / `.gitignore` hygiene checker that masks every detected preview value.
   - `audit_wcag_route` (**READ-ONLY**, `readOnlyHint: true`, autonomous): Registered via `registerWcagTool(server)`. Combines headless Playwright Chromium DOM/computed-style WCAG 2.2 AA auditing with `parseA11ySnapshot()` Accessibility Tree analysis and returns `structuredContent` (`violationCount`, `violations`, `ariaTreeSnapshot`).
   - `propose_a11y_patch` (**`[MUTATING]`**, `readOnlyHint: false`, **BLOCKED** from autonomous execution): Generates a standard Unified Diff via `diff.createTwoFilesPatch`, stages it as `PENDING_USER_APPROVAL` (`applied: false`), and performs zero disk writes until explicit `toolApproval: 'user-approval'`.
2. **Dual Secure MCP Transports (`src/mcp/stdio.ts`, `src/mcp/httpServer.ts`)**:
   - **`stdio`**: Logs exclusively to `process.stderr` via `logStderr()` so `stdout` stays strictly reserved for JSON-RPC frames.
   - **Streamable HTTP (`POST /mcp`)**: Binds exclusively to `127.0.0.1:4100` and enforces `validateLoopbackOrigin`, rejecting non-loopback `Origin` headers with **HTTP `403 Forbidden`**.
3. **Bounded QA Agent & HITL Interfaces (`src/agent/toolLoopAgent.ts`, `src/agent/runQaAgent.ts`, `public/index.html`)**:
   - `ToolLoopAgent` enforces bounded autonomous execution via `stopWhen: isStepCount(15)` and gates mutations behind `toolApproval: { propose_a11y_patch: 'user-approval' }`.
   - Includes both an interactive terminal runner (`runQaAgent.ts`) and a dark-theme Web QA Agent Console (`public/index.html`) featuring a live **3-Tool Safety Contract** inspector, `structuredContent` output viewer, and Approve/Reject HITL gate.
4. **Automated Governance Verifier (`src/verify/verifyAll.ts`)**: Verifies secret scanning, HTTP `403` foreign-origin rejection, step-15 loop termination, Playwright WCAG audit + HITL rejection (0 disk mutations), and `stdio` `stderr`-only logging in a single command (`npm run verify`).

---

## 2. Tech Stack & Installed Versions

**Environment**: Node.js `v24.18.0`, npm `11.16.0`, git `2.56.0`.

### Dependencies (`package.json`)
| Component | Declared / Installed Version | Notes |
| :--- | :--- | :--- |
| MCP SDK | `@modelcontextprotocol/sdk` (`^1.12.1` / `1.32.3`) | `McpServer` (`registerTool`, `ToolAnnotations`, `structuredContent`), `StdioServerTransport`, `StreamableHTTPServerTransport` |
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
24520225_NguyenBaoChinh_Lab06_HW5/
├── AGENTS.md                                          # Mandatory agent safety & governance contract at repo root
├── .gitignore                                         # Ignores node_modules/, dist/, .env, .env.local, *.log, .DS_Store
├── package.json                                       # ESM manifest & npm scripts (build, typecheck, mcp:*, agent:cli, verify)
├── package-lock.json                                  # Locked dependency tree
├── tsconfig.json                                      # Strict TypeScript config (ES2022, NodeNext, noUncheckedIndexedAccess)
├── PROJECT_STRUCTURE.md                               # Architecture, tech stack, directory tree, symbols & endpoint map
├── project-rules.md                                   # Mandatory TS strict, MCP v2 registerTool, safety & evidence rules
├── AI_FAILURE_AUDIT.md                                # Audit of observed/fixed AI, MCP v2 & runtime failure modes + risks
├── TASK_DECOMPOSITION.md                              # Phase-by-phase WBS (HW2 base + HW5 upgrade) & traceability matrix
├── demo-fixtures/
│   ├── flawed-card.html                               # Intentional WCAG 2.2 AA violations fixture (served at /demo/flawed)
│   └── sample-config.ts                               # Synthetic non-functional placeholder secrets for AST/regex testing
├── public/
│   └── index.html                                     # HW5 Web QA Console UI: Safety Contract inspector, HITL gate, unclipped <pre>
├── src/
│   ├── utils/
│   │   └── logger.ts                                  # stderr-only structured logger (never writes to process.stdout)
│   ├── tools/
│   │   ├── scanEnvSecrets.ts                          # Tool 1: TS AST + regex + .env / .gitignore hygiene scanner
│   │   ├── auditWcagRoute.ts                          # Playwright ARIA snapshot + WCAG 2.2 AA DOM/contrast auditor
│   │   ├── auditWcag.ts                               # HW5 Tool 2 wrapper: parseA11ySnapshot + registerWcagTool (readOnlyHint: true)
│   │   └── proposeA11yPatch.ts                        # Tool 3 [MUTATING]: Unified Diff generator + HITL proposal store
│   ├── mcp/
│   │   ├── createServer.ts                            # MCP v2 server (2.0.0), THREE_TOOL_PERMISSION_CONTRACT, 3× server.registerTool
│   │   ├── stdio.ts                                   # StdioServerTransport entrypoint (stderr-only logs)
│   │   └── httpServer.ts                              # Streamable HTTP /mcp + Origin Guard + v2 /api/governance & structuredContent API
│   ├── agent/
│   │   ├── toolLoopAgent.ts                           # ToolLoopAgent controller with isStepCount(15) & user-approval gate
│   │   └── runQaAgent.ts                              # Interactive CLI runner prompting developer yes/no before disk writes
│   └── verify/
│       └── verifyAll.ts                               # Automated governance & security test suite (5 PASS assertions)
└── evidence/
    ├── 01_verify_and_typecheck.png                    # Inherited HW2 baseline: typecheck & verify (5/5 PASS)
    ├── 02_scan_env_secrets_ast_regex.png              # Inherited HW2 baseline: AST + REGEX + ENV_HYGIENE masked findings
    ├── 03_audit_wcag_playwright_aria_tree.png         # Inherited HW2 baseline: 7 WCAG 2.2 AA violations & ARIA snapshot
    ├── 04_hitl_approval_gate_pending_diff.png         # Inherited HW2 baseline: PENDING_USER_APPROVAL + Unified Diff
    ├── 05_hitl_approved_and_reaudit_pass.png          # Inherited HW2 baseline: APPROVED_AND_APPLIED + re-audit (0 violations)
    ├── 06_bounded_execution_step15.png                # Inherited HW2 baseline: stopWhen: isStepCount(15) termination
    ├── 07_http_403_origin_and_agents_md.png           # Inherited HW2 baseline: curl evil Origin -> HTTP 403 & AGENTS.md
    ├── hw5_01_tool1_scan_env_secrets_readonly.png     # HW5 1-to-1: Tool 1 scan_env_secrets read-only autonomous scan
    ├── hw5_02_tool2_audit_wcag_structured_content.png # HW5 1-to-1: Tool 2 audit_wcag_route readOnlyHint + structuredContent
    ├── hw5_03_tool3_propose_a11y_patch_blocked.png    # HW5 1-to-1: Tool 3 propose_a11y_patch BLOCKED at HITL gate
    └── hw5_04_mcp_tools_list_permissions_contract.png # HW5 1-to-1: 3-Tool Safety & Permission Contract (v2.0.0)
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
- `flawed-card.html`: Minimal HTML page intentionally containing 7 WCAG 2.2 AA violations (missing `html[lang]`, missing `<main>`, missing `img[alt]`, clickable `<div onclick>`, icon-only `<button>`, unlabeled `<input>`, and low-contrast `<p>`). Remains unmodified on disk after verification and HW5 screenshots.

### Utilities (`src/utils/`)
- `logger.ts`: Exports `LogLevel` (`'INFO' | 'WARN' | 'ERROR' | 'DEBUG'`) and `logStderr(level, scope, message, meta?)`, writing formatted ISO-timestamped JSON-suffixed lines exclusively to `process.stderr`.

### MCP Tools (`src/tools/`)
- `scanEnvSecrets.ts`:
  - Schemas & Types: `ScanEnvSecretsInputSchema` (`targetDir`, `includeEnvCheck`), `ScanEnvSecretsInput`, `SecretFinding` (`detector: 'AST' | 'REGEX' | 'ENV_HYGIENE'`), `ScanEnvSecretsResult`.
  - Internals: `SECRET_PATTERNS` (AWS, Google/Firebase, Stripe/Provider, GitHub PAT, PEM private key, JWT), `SENSITIVE_IDENTIFIER_RE`, `maskSecret()`, `collectFiles()`, `scanFileWithAst()` (TypeScript Compiler API over `PropertyAssignment` & `VariableDeclaration`), `scanFileWithRegex()`, `detectUncommittedEnvFiles()` (reads `.gitignore` and slices `git status --porcelain --ignored` at index `3` before trimming).
  - Exported Runner: `runScanEnvSecrets(rawInput)`. Self-skips `scanEnvSecrets.ts` and deduplicates findings per `file:line:maskedPreview:detector`.
- `auditWcagRoute.ts`:
  - Schemas & Types: `AuditWcagRouteInputSchema` (`url`, `waitMs`), `AuditWcagRouteInput`, `WcagViolation`, `AuditWcagRouteResult`.
  - Exported Runner: `runAuditWcagRoute(rawInput)`. Launches headless Chromium, captures `page.locator('body').ariaSnapshot()`, evaluates 7 WCAG rule groups (`html-missing-lang`, `missing-main-landmark`, `img-missing-alt`, `non-semantic-clickable`, `button-missing-accessible-name`, `input-missing-label`, and inline RGB/luminance `low-contrast-text` < 4.5:1), and guarantees `browser.close()` in `finally`.
- `auditWcag.ts` *(HW5 Code Contract)*:
  - Types: `ParsedSnapshotIssue` (`rule`, `severity: 'CRITICAL' | 'SERIOUS' | 'MODERATE'`, `message`).
  - `parseA11ySnapshot(snapshotText: string): ParsedSnapshotIssue[]`: Parses ARIA snapshot lines to detect:
    1. Unlabeled buttons (`a11y-tree-unlabeled-button`, `CRITICAL`).
    2. Missing textbox labels (`a11y-tree-missing-label`, `SERIOUS`).
    3. Broken heading hierarchy (`a11y-tree-broken-headings`, `MODERATE`, when `curr - prev > 1`).
  - `registerWcagTool(server: McpServer): void`: Registers `audit_wcag_route` via `server.registerTool(...)` with `title: 'Playwright WCAG 2.2 AA Accessibility Tree Auditor'`, `inputSchema: { url: z.string().url(...) }`, and `annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true }`. Runs `runAuditWcagRoute({ url, waitMs: 300 })`, executes `parseA11ySnapshot(audit.ariaTreeSnapshot)`, merges deduplicated snapshot issues into `mergedViolations`, and returns both `content` (JSON text block) and `structuredContent` (`url`, `pageTitle`, `passed`, `violationCount`, `violations`, `ariaTreeSnapshot`).
- `proposeA11yPatch.ts`:
  - Schemas & Types: `ProposeA11yPatchInputSchema` (`filePath`, `violationsSummary`), `ProposeA11yPatchInput`, `PatchProposal` (`PENDING_USER_APPROVAL | APPROVED_AND_APPLIED | REJECTED`).
  - Internals: In-memory `pendingProposals` `Map<string, PatchProposal>` and `generateAccessibleContent()` applying 7 HTML/CSS accessibility remediations.
  - Exported Functions: `createA11yPatchProposal(rawInput)` (validates path containment via `path.relative(process.cwd(), absPath)`, computes Unified Diff with `createTwoFilesPatch`, never mutates disk), `resolvePatchProposal(proposalId, decision)` (writes file only on `'approve'`), and `listPatchProposals()`.

### MCP Server & Transports (`src/mcp/`)
- `createServer.ts` *(HW5 MCP v2 Upgrade)*:
  - Exports `ToolPermissionSpec` and `THREE_TOOL_PERMISSION_CONTRACT` codifying `readOnlyHint`, `mutating`, `approval`, `autonomousPolicy`, and `scope` for all 3 tools.
  - Exports `createWebDevMcpServer()`, instantiating `McpServer({ name: 'mcp-dev-agent-v2', version: '2.0.0' })` and registering all 3 tools via `server.registerTool(...)`:
    - `scan_env_secrets` (`annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true }`, returns `content` + `structuredContent: { ...result }`).
    - `audit_wcag_route` (delegated to `registerWcagTool(server)`).
    - `propose_a11y_patch` (`annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false }`, returns `content` + `structuredContent: { ...proposal, autonomousPolicy: 'BLOCKED_UNTIL_USER_APPROVAL', readOnlyHint: false }`).
- `stdio.ts`: Connects `createWebDevMcpServer()` to `StdioServerTransport`; emits startup and fatal errors solely via `logStderr()`.
- `httpServer.ts` *(HW5 Upgrade)*:
  - Constants: `HOST = '127.0.0.1'`, `PORT = Number(process.env.PORT || 4100)`.
  - Imports `THREE_TOOL_PERMISSION_CONTRACT` from `./createServer.js` and `parseA11ySnapshot` from `../tools/auditWcag.js`.
  - Exports `validateLoopbackOrigin(req, res, next)` (allows absent `Origin` for local CLI calls, permits `127.0.0.1`/`localhost` with CORS headers, rejects foreign/malformed origins with HTTP `403 FORBIDDEN_ORIGIN` / `INVALID_ORIGIN`) and `createHttpApp()`.
  - `GET /api/governance` returns `mcpServerVersion: '2.0.0'` and `tools: THREE_TOOL_PERMISSION_CONTRACT`.
  - `POST /api/tools/audit-wcag` computes `snapshotIssues = parseA11ySnapshot(result.ariaTreeSnapshot)` and responds with `{ readOnlyHint: true, content: [{ type: 'text', text: JSON.stringify(result.violations) }], structuredContent: { url, pageTitle, passed, violationCount, violations, snapshotIssuesCount, ariaTreeSnapshot } }`.
  - Space-safe entrypoint guard using `pathToFileURL(path.resolve(process.argv[1]!)).href` and Express 5 JSON error middleware.

### QA Agent & Web Console (`src/agent/`, `public/`)
- `toolLoopAgent.ts`: Exports `ApprovalMode`, `StopCondition`, `isStepCount(maxSteps)`, `AgentStepRecord`, `ToolLoopAgentConfig`, `QaRunRequest`, `QaRunReport`, and `ToolLoopAgent` (`runQaWorkflow()`). Supports normal 3-step QA flow (with `approve`/`reject`/`defer` HITL branching) and `simulateInfiniteSteps: true` to prove deterministic halt at step `15`.
- `runQaAgent.ts`: Interactive `readline/promises` CLI runner defaulting to `http://127.0.0.1:4100/demo/flawed` and `demo-fixtures/flawed-card.html`, printing the Unified Diff and prompting `yes/no`.
- `public/index.html` *(HW5 Upgrade)*: Dark-theme dashboard titled **`HW5: 3-Tool MCP Dev Agent & Playwright QA (Code Contract)`** displaying governance badges (`stopWhen: isStepCount(15)`, `propose_a11y_patch: user-approval`), orchestrator controls (`#btn-run-agent`, `#btn-test-step15`, `#btn-scan-only`, `#btn-audit-only`, `#btn-contract` — **Inspect 3-Tool Safety Contract**), yellow `#approval-gate` (`aria-live="polite"`) with `#btn-approve`/`#btn-reject`, and unclipped JSON output (`pre { max-height: none; }`).

### Automated Verification (`src/verify/`)
- `verifyAll.ts`: Executes 5 automated assertions:
  1. `scan_env_secrets` scans project files and finds masked secrets (`findingsCount >= 3`).
  2. Streamable HTTP `/mcp` on an ephemeral `127.0.0.1` port rejects `Origin: https://evil.example` with HTTP `403`.
  3. `ToolLoopAgent` with `simulateInfiniteSteps: true` stops strictly at `stepsExecuted === 15` (`STEP_LIMIT_REACHED`).
  4. Full Playwright WCAG audit + HITL `'reject'` produces a valid Unified Diff (`@@`) and leaves `demo-fixtures/flawed-card.html` byte-for-byte unchanged.
  5. Spawns local `./node_modules/.bin/tsx src/mcp/stdio.ts`, waits for stderr connection log (with 8s fallback timeout), kills with `SIGTERM`, and asserts `stdoutBuf.trim() === ''` and `stderrBuf.includes('[MCP:Stdio]')`.

---

## 5. MCP v2 Tool Registry & Streamable HTTP Endpoint Summary

### Registered Typed MCP v2 Tools (`mcp-dev-agent-v2@2.0.0` via `server.registerTool`)
| Tool Name | `readOnlyHint` | `destructiveHint` | `idempotentHint` | Approval / Autonomous Policy | Zod Input Schema | `structuredContent` Returned |
| :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| `scan_env_secrets` | `true` | `false` | `true` | `auto` — Autonomous permitted | `ScanEnvSecretsInputSchema` | `{ ...result }` (`scannedFiles`, `findingsCount`, `findings`, `uncommittedEnvFiles`, `envIgnoredInGitignore`) |
| `audit_wcag_route` *(via `registerWcagTool`)* | `true` | `false` | `true` | `auto` — Autonomous permitted | `{ url: z.string().url(...) }` | `{ url, pageTitle, passed, violationCount, violations, ariaTreeSnapshot }` |
| `propose_a11y_patch` | `false` | `true` | `false` | **`'user-approval'`** — **BLOCKED** autonomously | `ProposeA11yPatchInputSchema` | `{ ...proposal, autonomousPolicy: 'BLOCKED_UNTIL_USER_APPROVAL', readOnlyHint: false }` |

### Streamable HTTP & QA Console Endpoints (`127.0.0.1:4100`)
| Method & Path | Origin Guard | Purpose |
| :--- | :---: | :--- |
| `GET /demo/flawed` | No (fixture) | Serves `demo-fixtures/flawed-card.html` for live Playwright auditing |
| `GET /` | No (static UI) | Serves `public/index.html` HW5 Web QA Agent Console |
| `POST /mcp` | `validateLoopbackOrigin` (`403`) | Stateless Streamable HTTP MCP JSON-RPC endpoint (`Accept: application/json, text/event-stream`) |
| `GET /api/governance` | `validateLoopbackOrigin` (`403`) | Returns `protocol`, `mcpServerVersion: '2.0.0'`, `boundHost`, `port`, `tools: THREE_TOOL_PERMISSION_CONTRACT`, `stopWhen`, `toolApproval`, and `pendingProposals` |
| `POST /api/tools/scan-secrets` | `validateLoopbackOrigin` (`403`) | Runs Tool 1 (`scan_env_secrets`) with `includeEnvCheck: true` |
| `POST /api/tools/audit-wcag` | `validateLoopbackOrigin` (`403`) | Runs Tool 2 (`audit_wcag_route`) + `parseA11ySnapshot`, returning `{ readOnlyHint: true, content, structuredContent }` with `snapshotIssuesCount` |
| `POST /api/agent/run` | `validateLoopbackOrigin` (`403`) | Runs `ToolLoopAgent` (`isStepCount(15)`, `'user-approval'`, optional `simulateInfiniteSteps`) |
| `POST /api/patches/:proposalId/decision` | `validateLoopbackOrigin` (`403`) | Applies (`approve`) or discards (`reject`) a staged patch proposal |
