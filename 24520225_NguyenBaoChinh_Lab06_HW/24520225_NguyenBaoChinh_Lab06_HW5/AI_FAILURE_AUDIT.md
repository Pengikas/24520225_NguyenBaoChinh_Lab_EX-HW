# AI Failure Audit — Lab 06 Homework 5 (`24520225_NguyenBaoChinh_Lab06_HW5`)

This document audits AI code-generation, MCP protocol migration, runtime, and agent-governance failure modes for the **Homework 5 MCP v2 Dev Agent & Playwright QA repository (`24520225_NguyenBaoChinh_Lab06_HW5`)** (15% rubric weight). Every audited entry follows the mandatory **4-part post-mortem contract** (Slides 18 & 29): **(1) Prompt issued**, **(2) Faulty AI output**, **(3) Architectural root-cause explanation**, and **(4) Verified manual fix applied**.

---

## 1. Summary Matrix

| ID | Failure Mode | Severity | Status | Codebase Reference |
| :--- | :--- | :--- | :--- | :--- |
| **AF-01** | `tsx`/`esbuild` `__name()` Helper Injection Inside Playwright `page.evaluate()` | High | **Observed & Fixed** | `src/tools/auditWcagRoute.ts` (`a396ed6`) |
| **AF-02** | Space-Encoded `import.meta.url` Main-Module Guard Mismatch | High | **Observed & Fixed** | `src/mcp/httpServer.ts` (`ef86d7f`) |
| **AF-03** | Premature `line.trim()` Corrupting `git status --porcelain` Prefix Slicing | Medium | **Observed & Fixed** | `src/tools/scanEnvSecrets.ts` (`ec0ff03`) |
| **AF-04** | Sibling-Directory Prefix Bypass in `absPath.startsWith(process.cwd())` | High | **Observed & Fixed** | `src/tools/proposeA11yPatch.ts` (`8ded108`) |
| **AF-05** | Fixed-Timeout Flake in `stdio` Transport Verification | Low | **Observed & Fixed** | `src/verify/verifyAll.ts` (`a396ed6`) |
| **AF-06** | Unbounded Autonomous Loops & Silent Mutating Tool Execution | Critical | **Mitigated & Verified** | `src/agent/toolLoopAgent.ts`, `src/tools/proposeA11yPatch.ts`, `evidence/hw5_03` |
| **AF-07** | `stdio` `stdout` Corruption & Cross-Origin DNS Rebinding on HTTP `/mcp` | Critical | **Mitigated & Verified** | `src/utils/logger.ts`, `src/mcp/stdio.ts`, `src/mcp/httpServer.ts`, `evidence/01,07` |
| **AF-08** | Synthetic `googleMapsKey` Fixture Length vs. Strict `{35}` Regex Boundary | Low | **Observed Edge Case** | `demo-fixtures/sample-config.ts`, `src/tools/scanEnvSecrets.ts`, `evidence/hw5_01` |
| **AF-09** | Legacy `server.tool(...)` Omitting Machine-Readable `readOnlyHint` & `structuredContent` *(HW5)* | High | **Observed & Fixed (HW5)** | `src/tools/auditWcag.ts` (`84271a7`), `src/mcp/createServer.ts` (`195607c`) |
| **AF-10** | Strict TS Index-Signature Errors on `structuredContent` & `noUncheckedIndexedAccess` *(HW5)* | Medium | **Prevented & Verified (HW5)** | `src/tools/auditWcag.ts` (`84271a7`), `src/mcp/createServer.ts` (`195607c`) |
| **AF-11** | Clipped `<pre>` Output (`max-height: 360px`) Hiding Tool 3 `BLOCKED` & `ariaTreeSnapshot` *(HW5)* | Medium | **Observed & Fixed (HW5)** | `public/index.html` (`c43a58e`), `evidence/hw5_02`, `evidence/hw5_04` |
| **AF-12** | Streamable HTTP `Accept` Header & REST vs. MCP `violationCount` Merging *(HW5)* | Low | **Observed & Documented (HW5)** | `src/mcp/httpServer.ts`, `src/tools/auditWcag.ts` |
| **AF-13** | Production Hardening Gaps (In-Memory Store, Regex Patching, Stateless HTTP, Concurrency/SSRF, Advisories, `outputSchema`, CI `tools/list` Check) | Medium | **Residual Risk** | `src/tools/`, `src/mcp/`, `src/verify/verifyAll.ts`, `package-lock.json` |

---

## 2. Detailed 4-Part Post-Mortem Analysis (`AF-01`–`AF-12`)

### AF-01: `tsx`/`esbuild` `__name()` Helper Injection Inside Playwright `page.evaluate()`
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Compute WCAG 2.2 AA contrast ratio inside Playwright `page.evaluate()`."*
- **(2) Faulty AI output**: Named helper arrow functions inside `page.evaluate()` causing `ReferenceError: __name is not defined`.
- **(3) Architectural root-cause explanation**: `esbuild` (`tsx`) injects `__name()` metadata wrappers that do not exist inside the browser evaluation sandbox.
- **(4) Verified manual fix applied (`a396ed6`)**: Inlined RGB parsing, luminance, and contrast calculations directly inside the `forEach` callback in `src/tools/auditWcagRoute.ts`.

### AF-02: Space-Encoded `import.meta.url` Main-Module Guard Mismatch
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Guard `app.listen()` so HTTP server runs only when invoked directly."*
- **(2) Faulty AI output**: `if (import.meta.url === \`file://${process.argv[1]}\`)`.
- **(3) Architectural root-cause explanation**: `import.meta.url` percent-encodes spaces (`UIT%20lecture`) while `process.argv[1]` does not.
- **(4) Verified manual fix applied (`ef86d7f`)**: Replaced with `pathToFileURL(path.resolve(process.argv[1]!)).href` in `src/mcp/httpServer.ts`.

### AF-03: Premature `line.trim()` Corrupting `git status --porcelain` Prefix Slicing
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Detect uncommitted `.env` files from `git status --porcelain --ignored`."*
- **(2) Faulty AI output**: `const filePart = line.trim().slice(3).trim();` (drops leading `.` from `.env`).
- **(3) Architectural root-cause explanation**: Porcelain status codes can begin with a leading space; trimming first shifts indices left by 1.
- **(4) Verified manual fix applied (`ec0ff03`)**: Checked `if (line.length < 4) continue;` and extracted `line.slice(3).trim()` in `src/tools/scanEnvSecrets.ts` (`evidence/hw5_01_tool1_scan_env_secrets_readonly.png`).

### AF-04: Sibling-Directory Prefix Bypass in `absPath.startsWith(process.cwd())`
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Reject paths escaping the repository root in `propose_a11y_patch`."*
- **(2) Faulty AI output**: `if (!absPath.startsWith(process.cwd())) throw new Error(...);`.
- **(3) Architectural root-cause explanation**: String prefix checks allow sibling folders like `..._HW5_evil/` to bypass the jail.
- **(4) Verified manual fix applied (`8ded108`)**: Validated via `path.relative(process.cwd(), absPath)` rejecting `..` and absolute paths in `src/tools/proposeA11yPatch.ts`.

### AF-05: Fixed-Timeout Flake in `stdio` Transport Verification
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Verify MCP `stdio` server writes 0 bytes to `stdout`."*
- **(2) Faulty AI output**: Hard `1500ms` timeout around `spawn('npx', ['tsx', 'src/mcp/stdio.ts'])`.
- **(3) Architectural root-cause explanation**: `npx` cold startup routinely exceeds 1500ms on loaded machines.
- **(4) Verified manual fix applied (`a396ed6`)**: Spawned local `node_modules/.bin/tsx` and waited for `[MCP:Stdio]` + `MCP Server connected` on `stderr` in `src/verify/verifyAll.ts`.

### AF-06: Unbounded Autonomous Loops & Silent Mutating Tool Execution
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Orchestrate `scan_env_secrets`, `audit_wcag_route`, and `propose_a11y_patch` in `ToolLoopAgent`."*
- **(2) Faulty AI output**: Unbounded `while` loop invoking `fs.writeFile` autonomously with no human gate.
- **(3) Architectural root-cause explanation**: Missing step caps and approval gates risk infinite loops and unauthorized filesystem writes.
- **(4) Verified manual fix applied (`ef86d7f`, `8ded108`)**: Enforced `stopWhen: isStepCount(15)` and `toolApproval: { propose_a11y_patch: 'user-approval' }` (`evidence/hw5_03_tool3_propose_a11y_patch_blocked.png`).

### AF-07: `stdio` `stdout` Corruption & Cross-Origin DNS Rebinding on HTTP `/mcp`
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Add logging to `stdio` and expose `/mcp` over Express HTTP."*
- **(2) Faulty AI output**: `console.log(...)` on `stdio` and `app.listen(4100, '0.0.0.0')` without `Origin` validation.
- **(3) Architectural root-cause explanation**: Plain text on `stdout` breaks JSON-RPC framing; `0.0.0.0` without `Origin` checks invites DNS rebinding attacks.
- **(4) Verified manual fix applied (`ba149fb`, `ef86d7f`)**: Sent 100% of logs to `process.stderr` and bound HTTP to `127.0.0.1` with `validateLoopbackOrigin` returning `HTTP 403` for foreign origins.

### AF-08: Synthetic `googleMapsKey` Fixture Length vs. Strict `{35}` Regex Boundary
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Add fake Google Maps key to `demo-fixtures/sample-config.ts`."*
- **(2) Faulty AI output**: `googleMapsKey: 'AIzaSyDemoFakeKeyForHomework2ScannerTest12345'` (41 chars after `AIza`).
- **(3) Architectural root-cause explanation**: Standard regex `/\bAIza[0-9A-Za-z\-_]{35}\b/g` expects a word boundary after exactly 35 chars.
- **(4) Verified manual fix applied (`ec0ff03`)**: Preserved both spec regex and fixture intact; 5 masked findings remain verified (`evidence/hw5_01_tool1_scan_env_secrets_readonly.png`).

### AF-09: Legacy `server.tool(...)` Omitting Machine-Readable `readOnlyHint` & `structuredContent` *(HW5)*
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Upgrade the inherited HW2 MCP server to satisfy the Homework 5 3-Tool Safety & Permission Contract."*
- **(2) Faulty AI output**:
  ```ts
  server.tool('audit_wcag_route', 'desc', schema, async (args) => ({
    content: [{ type: 'text', text: JSON.stringify(result) }], // no annotations, no structuredContent
  }));
  ```
- **(3) Architectural root-cause explanation**: Deprecated MCP v1 `server.tool(...)` omits machine-readable `annotations.readOnlyHint` safety flags and structured JSON output required by MCP v2 (`2026-07-28`) clients.
- **(4) Verified manual fix applied (`84271a7`, `195607c`)**: Created `src/tools/auditWcag.ts` (`registerWcagTool`, `parseA11ySnapshot`), migrated all 3 tools in `src/mcp/createServer.ts` to `server.registerTool(...)` (`mcp-dev-agent-v2@2.0.0`), added `THREE_TOOL_PERMISSION_CONTRACT` (`readOnlyHint`: `true`, `true`, `false`), and returned `structuredContent` (`evidence/hw5_02_tool2_audit_wcag_structured_content.png`, `evidence/hw5_04_mcp_tools_list_permissions_contract.png`).

### AF-10: Strict TypeScript Typing on `structuredContent` & `noUncheckedIndexedAccess` *(HW5)*
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Implement `parseA11ySnapshot()` and return typed objects in `structuredContent` under `strict: true` and `noUncheckedIndexedAccess: true`."*
- **(2) Faulty AI output**:
  ```ts
  return { content: [...], structuredContent: result }; // TS2322: missing index signature
  if (headingLevels[i] - headingLevels[i - 1] > 1) { ... } // TS2532: possibly undefined
  ```
- **(3) Architectural root-cause explanation**: `structuredContent` expects `Record<string, unknown>`, and `noUncheckedIndexedAccess` types indexed array access as `number | undefined`.
- **(4) Verified manual fix applied (`84271a7`, `195607c`)**: Spread typed DTOs into plain objects (`{ ...result }`) and narrowed heading-level indices in `parseA11ySnapshot()`. Passed `npm run typecheck` with `0` errors (`evidence/hw5_00_cli_contract_verification_log.txt`).

### AF-11: Clipped `<pre>` Output (`max-height: 360px`) Hiding Critical Fields in Screenshots *(HW5)*
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Capture full-page screenshots showing the 3-Tool Permission Contract and `audit_wcag_route` `structuredContent`."*
- **(2) Faulty AI output**:
  ```css
  pre { max-height: 360px; overflow: auto; } /* hides Tool 3 BLOCKED & ariaTreeSnapshot */
  ```
- **(3) Architectural root-cause explanation**: Inner scroll clipping conceals key contract fields during automated full-page evidence capture.
- **(4) Verified manual fix applied (`c43a58e`)**: Changed `pre` in `public/index.html` to `max-height: none;`. Confirmed all 4 unique HW5 screenshots show full unclipped payloads (`evidence/hw5_01`–`hw5_04`).

### AF-12: Streamable HTTP `Accept` Header & REST vs. MCP `violationCount` Merging *(HW5)*
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Test `POST /mcp` JSON-RPC `tools/list` and compare REST vs. MCP `audit_wcag_route` outputs."*
- **(2) Faulty AI output**:
  ```bash
  curl -X POST http://127.0.0.1:4100/mcp -H "Content-Type: application/json" -d '...' # HTTP 406!
  ```
- **(3) Architectural root-cause explanation**: `StreamableHTTPServerTransport` requires `Accept: application/json, text/event-stream` for SSE/JSON responses. Additionally, the REST helper exposes `snapshotIssuesCount` separately from DOM `violationCount`, whereas `registerWcagTool` merges deduplicated snapshot issues into `mergedViolations`.
- **(4) Verified manual fix applied (`c43a58e`, docs)**: Sent the required `Accept` header during live MCP verification and documented the REST vs. MCP count distinction explicitly.

---

## 3. Residual Risks & Production Hardening Recommendations (`AF-13`)

1. **In-Memory `pendingProposals` Store & Unauthenticated Approval Endpoint**: Persist proposals durably with TTL eviction and reviewer authentication outside local demos.
2. **Regex-Based HTML Remediation (`proposeA11yPatch.ts`)**: Migrate to an AST transformer for arbitrary HTML/JSX/TSX repos.
3. **Stateless HTTP Transport & Absent `Origin` Allowance (`httpServer.ts`)**: Enforce session tracking and Bearer/mTLS auth beyond `127.0.0.1`.
4. **Unbounded Playwright Concurrency & SSRF Surface (`auditWcagRoute.ts`)**: Add hostname allowlist, concurrency semaphore, and rate limiting.
5. **Dependency Advisories & `esbuild` Postinstall Notice (`package-lock.json`)**: Audit via `npm audit` and review install scripts in CI.
6. **Optional Zod `outputSchema` Enforcement**: Declare Zod `outputSchema` in `server.registerTool(...)` for automatic runtime output validation.
7. **Programmatic `tools/list` Annotation Assertion in `verifyAll.ts`**: Add automated assertion `[6]` verifying `readOnlyHint` (`true`, `true`, `false`) on every `npm run verify` run.
