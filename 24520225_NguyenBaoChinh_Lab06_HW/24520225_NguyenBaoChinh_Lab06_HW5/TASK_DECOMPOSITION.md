# Task Decomposition — Lab 06 Homework 5 (`24520225_NguyenBaoChinh_Lab06_HW5`)

Detailed Work Breakdown Structure (WBS) for **Homework 5: 3-Tool MCP Dev Agent & Playwright QA (Code Contract)** (`MCP 2026-07-28`), documenting both the inherited Homework 2 baseline (Phases 0–6) and the Homework 5 MCP v2 upgrade (Phases 7–11), traced to exact local Git commits on `main` and strictly unique 1-to-1 evidence screenshots.

---

## 1. Phase Overview

| Phase | Scope | Git Commit(s) | Status |
| :--- | :--- | :--- | :--- |
| **Phase 0** *(HW2 Base)* | Initialize repository, strict TypeScript config, `stderr`-only logger, and root `AGENTS.md` | `ba149fb` | Done |
| **Phase 1** *(HW2 Base)* | Create safe demo fixtures and Tool 1 (`scan_env_secrets` — TS AST + regex + `.env` hygiene) | `ec0ff03` | Done |
| **Phase 2** *(HW2 Base)* | Implement Tool 2 (`audit_wcag_route` — Playwright ARIA Tree) and Tool 3 (`propose_a11y_patch` `[MUTATING]`) | `8ded108` | Done |
| **Phase 3** *(HW2 Base)* | Register MCP server, add `stdio` & Streamable HTTP (`127.0.0.1` Origin Guard), `ToolLoopAgent`, CLI runner & Web QA Console UI | `ef86d7f` | Done |
| **Phase 4** *(HW2 Base)* | Add automated verification suite (`verifyAll.ts`), fix `page.evaluate` `__name` error, install deps & lockfile | `a396ed6` | Done |
| **Phase 5** *(HW2 Base)* | Capture 7 inherited HW2 baseline UI & terminal evidence screenshots into `evidence/` | `1202ac0` | Done |
| **Phase 6** *(HW2 Base)* | Author initial English engineering documentation | `c6292ba`, `aae16d3`, `981738a`, `4d61ca0` | Done |
| **Phase 7** *(HW5)* | Create `src/tools/auditWcag.ts` (`parseA11ySnapshot`, `registerWcagTool` with `server.registerTool`, `readOnlyHint: true`, `structuredContent`) | `84271a7` | Done |
| **Phase 8** *(HW5)* | Upgrade `src/mcp/createServer.ts` to `mcp-dev-agent-v2@2.0.0` (`THREE_TOOL_PERMISSION_CONTRACT`, 3× `server.registerTool`, `readOnlyHint` `true`/`true`/`false`) | `195607c` | Done |
| **Phase 9** *(HW5)* | Upgrade `src/mcp/httpServer.ts` & `public/index.html` (v2 `/api/governance`, `structuredContent`, `#btn-contract`, unclipped `<pre>`), run `typecheck` & `verify` (5/5 PASS) | `c43a58e` | Done |
| **Phase 10** *(HW5)* | Verify live `POST /mcp` JSON-RPC `tools/list`, capture 4 strictly unique 1-to-1 HW5 evidence screenshots (`hw5_01`–`hw5_04`) | `ff0b210` | Done |
| **Phase 11** *(HW5)* | Update all 4 English engineering docs (`PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md`) for HW5 | `ca878d9`, `a2c40ba`, `3543308`, *(this commit)* | Done |

---

## 2. Detailed Task Breakdown

### Inherited Homework 2 Foundation (Phases 0–6)
- **Phase 0 (`ba149fb`)**: Scaffolded `src/{utils,tools,mcp,agent,verify}`, `demo-fixtures/`, `public/`, `evidence/`, `.gitignore`, strict `tsconfig.json`, ESM `package.json`, `stderr`-only `src/utils/logger.ts`, and root `AGENTS.md`.
- **Phase 1 (`ec0ff03`)**: Created synthetic `demo-fixtures/sample-config.ts` and `demo-fixtures/flawed-card.html`; implemented Tool 1 `src/tools/scanEnvSecrets.ts` (TS Compiler API AST + regex + `.env`/`.gitignore` hygiene with `maskSecret()` and safe `git status --porcelain` slicing at index `3`).
- **Phase 2 (`8ded108`)**: Implemented `src/tools/auditWcagRoute.ts` (Playwright headless Chromium `ariaSnapshot` + 7 WCAG 2.2 AA rules) and `src/tools/proposeA11yPatch.ts` (`createTwoFilesPatch` Unified Diff, `path.relative` traversal containment, in-memory `PENDING_USER_APPROVAL` staging).
- **Phase 3 (`ef86d7f`)**: Implemented initial `src/mcp/createServer.ts`, `src/mcp/stdio.ts`, `src/mcp/httpServer.ts` (`127.0.0.1:4100`, `validateLoopbackOrigin` HTTP `403`, space-safe `pathToFileURL`), `src/agent/toolLoopAgent.ts` (`isStepCount(15)`, `'user-approval'`), `src/agent/runQaAgent.ts`, and `public/index.html`.
- **Phase 4 (`a396ed6`)**: Installed dependencies (`@modelcontextprotocol/sdk` `1.32.3`, `playwright` `1.66.1`, etc.), inlined RGB/luminance math inside `page.evaluate()` to fix `ReferenceError: __name is not defined`, and added 5-check `src/verify/verifyAll.ts`.
- **Phase 5 (`1202ac0`)**: Created gitignored synthetic `.env`, captured 7 baseline HW2 screenshots (`evidence/01_`–`07_`), and restored `demo-fixtures/flawed-card.html`.
- **Phase 6 (`c6292ba`, `aae16d3`, `981738a`, `4d61ca0`)**: Authored baseline English `PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, and `TASK_DECOMPOSITION.md`.

### Phase 7 — HW5 `src/tools/auditWcag.ts` (`84271a7`)
- **Task 7.1 — Implement `parseA11ySnapshot()`**: Added ARIA snapshot parser flagging unlabeled buttons (`a11y-tree-unlabeled-button`, `CRITICAL`), missing textbox labels (`a11y-tree-missing-label`, `SERIOUS`), and broken heading hierarchies (`a11y-tree-broken-headings`, `MODERATE`).
- **Task 7.2 — Implement `registerWcagTool(server)`**: Registered `audit_wcag_route` via `server.registerTool(...)` with `annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true }`, merging deduplicated snapshot issues into `mergedViolations`, and returning both `content` and `structuredContent` (`url`, `pageTitle`, `passed`, `violationCount`, `violations`, `ariaTreeSnapshot`).
- **Task 7.3 — Strict Typecheck Gate**: Passed `npm run typecheck` (`0` errors) and committed `src/tools/auditWcag.ts` as `84271a7`.

### Phase 8 — HW5 `src/mcp/createServer.ts` Upgrade (`195607c`)
- **Task 8.1 — Codify `THREE_TOOL_PERMISSION_CONTRACT`**: Exported `ToolPermissionSpec` and `THREE_TOOL_PERMISSION_CONTRACT` documenting `readOnlyHint`, `mutating`, `approval`, `autonomousPolicy`, and `scope` for all 3 tools.
- **Task 8.2 — Migrate Server to `mcp-dev-agent-v2@2.0.0`**: Replaced deprecated `server.tool(...)` calls with `server.registerTool(...)` for:
  - Tool 1 (`scan_env_secrets`): `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `structuredContent: { ...result }`.
  - Tool 2 (`audit_wcag_route`): delegated to `registerWcagTool(server)`.
  - Tool 3 (`propose_a11y_patch`): `readOnlyHint: false`, `destructiveHint: true`, `idempotentHint: false`, `structuredContent: { ...proposal, autonomousPolicy: 'BLOCKED_UNTIL_USER_APPROVAL', readOnlyHint: false }`.
- **Task 8.3 — Strict Typecheck Gate**: Passed `npm run typecheck` (`0` errors) and committed `src/mcp/createServer.ts` as `195607c`.

### Phase 9 — HW5 `httpServer.ts` & `public/index.html` Upgrade (`c43a58e`)
- **Task 9.1 — Expose Safety Contract & `structuredContent` API (`src/mcp/httpServer.ts`)**:
  - Updated `GET /api/governance` to return `mcpServerVersion: '2.0.0'` and `tools: THREE_TOOL_PERMISSION_CONTRACT`.
  - Updated `POST /api/tools/audit-wcag` to run `parseA11ySnapshot(result.ariaTreeSnapshot)` and return `{ readOnlyHint: true, content, structuredContent: { url, pageTitle, passed, violationCount, violations, snapshotIssuesCount, ariaTreeSnapshot } }`.
- **Task 9.2 — Upgrade Web QA Console UI (`public/index.html`)**:
  - Updated `<title>` and `<h1>` to **`HW5: 3-Tool MCP Dev Agent & Playwright QA (Code Contract)`**.
  - Added `#btn-contract` (**Inspect 3-Tool Safety Contract**) fetching `/api/governance` and hiding `#approval-gate`.
  - Changed `pre { max-height: 360px; }` to `pre { max-height: none; }` so full JSON payloads render unclipped in screenshots.
- **Task 9.3 — Full Verification Gate**: Passed `npm run typecheck` and all 5/5 assertions in `npm run verify`; committed as `c43a58e`.

### Phase 10 — Live MCP v2 Verification & 4 Unique 1-to-1 Evidence Screenshots (`ff0b210`)
- **Task 10.1 — Live `POST /mcp` JSON-RPC `tools/list`**: Verified against running `http://127.0.0.1:4100/mcp` (with `Accept: application/json, text/event-stream`), confirming all 3 tools report `annotations.readOnlyHint` as `true`, `true`, and `false` with `taskSupport: "forbidden"`.
- **Task 10.2 — Capture 4 Strictly Unique 1-to-1 Evidence PNGs (`evidence/`)**:
  - `hw5_01_tool1_scan_env_secrets_readonly.png` (`22e4559a…`, `190,263 B`) — Tool 1 autonomous read-only scan (`scannedFiles: 16`, `findingsCount: 5`, all masked).
  - `hw5_02_tool2_audit_wcag_structured_content.png` (`4fd09608…`, `331,394 B`) — Tool 2 `readOnlyHint: true`, `structuredContent`, `violationCount: 7`, `snapshotIssuesCount: 1`, `ariaTreeSnapshot`.
  - `hw5_03_tool3_propose_a11y_patch_blocked.png` (`d2f64dc1…`, `794,209 B`) — Tool 3 HITL gate blocking autonomous writes (`PENDING_USER_APPROVAL`, `applied: false`, Unified Diff, Approve/Reject buttons).
  - `hw5_04_mcp_tools_list_permissions_contract.png` (`fad7958e…`, `258,399 B`) — `mcpServerVersion: "2.0.0"` and 3-Tool Safety & Permission Contract (`readOnlyHint`: `true`/`true`/`false`, `BLOCKED`).
- **Task 10.3 — Visual Audit, SHA-256 Check & Fixture Integrity**: Stopped background server, inspected all 4 PNGs visually, verified 4 unique SHA-256 hashes, confirmed `git diff demo-fixtures/flawed-card.html` is empty, and committed `evidence/hw5_*.png` as `ff0b210`.

### Phase 11 — Update English Engineering Documentation (`ca878d9`, `a2c40ba`, `3543308`, *this commit*)
- **Task 11.1 — `PROJECT_STRUCTURE.md` (`ca878d9`)**: Updated architecture, directory tree, `auditWcag.ts` / `createServer.ts` / `httpServer.ts` / `index.html` symbols, MCP v2 registry table, and endpoints.
- **Task 11.2 — `project-rules.md` (`a2c40ba`)**: Updated rules for `server.registerTool`, `readOnlyHint` annotations, `structuredContent`, `parseA11ySnapshot`, `Accept` header, unclipped `<pre>`, and 1-to-1 HW5 evidence hygiene.
- **Task 11.3 — `AI_FAILURE_AUDIT.md` (`3543308`)**: Added HW5 audit entries `AF-09`–`AF-12` and expanded `AF-13` residual risks (`outputSchema`, CI `tools/list` assertion).
- **Task 11.4 — `TASK_DECOMPOSITION.md` *(this commit)***: Documented HW5 Phases 7–11 and complete Code Contract traceability matrix.

---

## 3. Requirements Traceability Matrix (HW5 Code Contract + Inherited Governance)

| # | Requirement | Task ID | Key File(s) & Symbol(s) | Strictly Unique Evidence | Commit(s) |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | **Tool 1: `scan_env_secrets`** (`readOnlyHint: true`, autonomous, static AST/regex scan across `.env`/config/src, masked) | Task 1.1–1.2, 8.2 | `src/tools/scanEnvSecrets.ts` (`runScanEnvSecrets`, `maskSecret`), `src/mcp/createServer.ts` | `evidence/hw5_01_tool1_scan_env_secrets_readonly.png` | `ec0ff03`, `195607c`, `ff0b210` |
| 2 | **Tool 2: `audit_wcag_route`** (`registerWcagTool`, `server.registerTool`, `parseA11ySnapshot`, `readOnlyHint: true`, `structuredContent`) | Task 2.1, 7.1–7.2, 9.1 | `src/tools/auditWcag.ts` (`registerWcagTool`, `parseA11ySnapshot`), `src/tools/auditWcagRoute.ts`, `src/mcp/httpServer.ts` | `evidence/hw5_02_tool2_audit_wcag_structured_content.png` | `8ded108`, `84271a7`, `c43a58e`, `ff0b210` |
| 3 | **Tool 3: `propose_a11y_patch`** (`readOnlyHint: false`, `BLOCKED` autonomous execution, requires `toolApproval: 'user-approval'`) | Task 2.2, 8.2 | `src/tools/proposeA11yPatch.ts` (`createA11yPatchProposal`), `src/mcp/createServer.ts`, `src/agent/toolLoopAgent.ts` | `evidence/hw5_03_tool3_propose_a11y_patch_blocked.png` | `8ded108`, `195607c`, `ff0b210` |
| 4 | **3-Tool Safety & Permission Contract Verification** (`mcpServerVersion: "2.0.0"`, `POST /mcp` `tools/list`, `typecheck`, `verify`, `git log`) | Task 8.1, 9.1–9.3, 10.1–10.3 | `src/mcp/createServer.ts` (`THREE_TOOL_PERMISSION_CONTRACT`), `src/mcp/httpServer.ts`, `public/index.html` (`#btn-contract`) | `evidence/hw5_04_mcp_tools_list_permissions_contract.png` | `195607c`, `c43a58e`, `ff0b210` |
| 5 | **Bounded Autonomous Execution** (`ToolLoopAgent`, `stopWhen: isStepCount(15)`) | Phase 3, 4 | `src/agent/toolLoopAgent.ts` (`isStepCount(15)`), `src/verify/verifyAll.ts` | `evidence/06_bounded_execution_step15.png` *(HW2 base)* | `ef86d7f`, `a396ed6`, `1202ac0` |
| 6 | **Transport Security** (`stdio` `stderr`-only; Streamable HTTP `127.0.0.1` `Origin` -> HTTP `403`) | Phase 0, 3, 4 | `src/utils/logger.ts`, `src/mcp/stdio.ts`, `src/mcp/httpServer.ts` (`validateLoopbackOrigin`) | `evidence/07_http_403_origin_and_agents_md.png` *(HW2 base)* | `ba149fb`, `ef86d7f`, `a396ed6` |
| 7 | **English Engineering Documentation** (`PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, `TASK_DECOMPOSITION.md`) | Phase 6, 11 | Root markdown files | Repository root | `ca878d9`, `a2c40ba`, `3543308`, *(this commit)* |
