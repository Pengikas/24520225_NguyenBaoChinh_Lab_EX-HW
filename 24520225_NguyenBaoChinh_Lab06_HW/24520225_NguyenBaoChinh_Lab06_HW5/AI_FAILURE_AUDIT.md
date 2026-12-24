# AI Failure Audit — Lab 06 Homework 5 (`24520225_NguyenBaoChinh_Lab06_HW5`)

This document audits common AI code-generation, MCP protocol migration, runtime, and agent-governance failure modes for the **Homework 5 MCP v2 Dev Agent & Playwright QA repository (`24520225_NguyenBaoChinh_Lab06_HW5`)**. It covers both the inherited Homework 2 baseline fixes and the Homework 5 MCP v2 Code Contract upgrade findings, verified mitigations, and residual production risks.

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
| **AF-09** | Legacy `server.tool(...)` Omitting Machine-Readable `readOnlyHint` & `structuredContent` | High | **Observed & Fixed (HW5)** | `src/tools/auditWcag.ts` (`84271a7`), `src/mcp/createServer.ts` (`195607c`) |
| **AF-10** | Strict TS Index-Signature Errors on `structuredContent` & `noUncheckedIndexedAccess` in `parseA11ySnapshot()` | Medium | **Prevented & Verified (HW5)** | `src/tools/auditWcag.ts` (`84271a7`), `src/mcp/createServer.ts` (`195607c`) |
| **AF-11** | Clipped `<pre>` Output (`max-height: 360px`) Hiding Tool 3 `BLOCKED` & `ariaTreeSnapshot` in Screenshots | Medium | **Observed & Fixed (HW5)** | `public/index.html` (`c43a58e`), `evidence/hw5_02`, `evidence/hw5_04` |
| **AF-12** | Streamable HTTP `Accept` Header Requirement & REST vs. MCP `violationCount` Merging Distinction | Low | **Observed & Documented (HW5)** | `src/mcp/httpServer.ts`, `src/tools/auditWcag.ts` |
| **AF-13** | Production Hardening Gaps (In-Memory Store, Regex Patching, Stateless HTTP, Concurrency/SSRF, Advisories, `outputSchema`, CI `tools/list` Check) | Medium | **Residual Risk** | `src/tools/`, `src/mcp/`, `src/verify/verifyAll.ts`, `package-lock.json` |

---

## 2. Detailed Analysis of Mitigated & Fixed Failure Modes

### AF-01: `tsx`/`esbuild` `__name()` Helper Injection Inside Playwright `page.evaluate()`
- **Issue Observed**: On the first run of `npm run verify`, `runAuditWcagRoute()` failed inside headless Chromium with `page.evaluate: ReferenceError: __name is not defined`.
- **Root Cause**: When executing TypeScript via `tsx` (`esbuild`), named local arrow/function declarations inside `page.evaluate()` are instrumented with `__name(fn, "...")` metadata helpers that exist in the transformed module scope, not in the browser evaluation context.
- **Implemented Fix (`src/tools/auditWcagRoute.ts`, `a396ed6`)**: Inlined RGB regex parsing, sRGB normalization, relative luminance, and contrast ratio calculation directly inside the `page.evaluate()` body with zero named helper functions.

### AF-02: Space-Encoded `import.meta.url` Main-Module Guard Mismatch
- **Issue Observed**: Standard template checks (`import.meta.url === \`file://${process.argv[1]}\``) silently fail when workspace paths contain spaces (`UIT lecture`), because `import.meta.url` percent-encodes spaces as `%20`.
- **Implemented Fix (`src/mcp/httpServer.ts`, `ef86d7f`)**: Replaced the guard with `pathToFileURL(path.resolve(process.argv[1]!)).href` and added a trailing Express 5 JSON error-handling middleware.

### AF-03: Premature `line.trim()` Corrupting `git status --porcelain` Prefix Slicing
- **Issue Observed**: Calling `line.trim()` before `.slice(3)` strips the leading space of two-character porcelain status codes (`" M .env"`), chopping off the leading `.` from `.env`.
- **Implemented Fix (`src/tools/scanEnvSecrets.ts`, `ec0ff03`)**: Checked `if (line.length < 4) continue;` and extracted `line.slice(3).trim()` directly. Verified detecting `uncommittedEnvFiles: [".env"]` in `evidence/hw5_01_tool1_scan_env_secrets_readonly.png`.

### AF-04: Sibling-Directory Prefix Bypass in `absPath.startsWith(process.cwd())`
- **Issue Observed**: A naive `absPath.startsWith(process.cwd())` accepts sibling directories sharing the same string prefix (`..._HW5_evil/secret.txt`).
- **Implemented Fix (`src/tools/proposeA11yPatch.ts`, `8ded108`)**: Switched to `path.relative(process.cwd(), absPath)`, rejecting values starting with `'..'` or `path.isAbsolute(relFromRoot)`.

### AF-05: Fixed-Timeout Flake in `stdio` Transport Verification
- **Issue Observed**: Spawning `npx tsx src/mcp/stdio.ts` with a hard `1500ms` timer flakes on cold starts.
- **Implemented Fix (`src/verify/verifyAll.ts`, `a396ed6`)**: Spawned local `node_modules/.bin/tsx` directly, waited for `[MCP:Stdio]` and `MCP Server connected` on `stderr` (plus `400ms` grace, `8000ms` fallback), and asserted `stdoutBuf.trim() === ''`.

### AF-06: Unbounded Autonomous Loops & Silent Mutating Tool Execution
- **Common AI Failure**: Agent loops without step ceilings or mutating tools writing directly to disk without human review.
- **Implemented Mitigation**:
  - `ToolLoopAgent` enforces `stopWhen: isStepCount(15)` prior to every step and halts deterministically with `STEP_LIMIT_REACHED` (`evidence/06_bounded_execution_step15.png`).
  - `propose_a11y_patch` enforces `toolApproval: { propose_a11y_patch: 'user-approval' }`, staging Unified Diffs as `PENDING_USER_APPROVAL` (`applied: false`) in `evidence/hw5_03_tool3_propose_a11y_patch_blocked.png` (leaving `demo-fixtures/flawed-card.html` unmodified).
  - Automated check `[4]` in `src/verify/verifyAll.ts` confirms rejecting a patch yields **0 disk modifications**.

### AF-07: `stdio` `stdout` Corruption & Cross-Origin DNS Rebinding on HTTP `/mcp`
- **Common AI Failure**: Using `console.log()` in MCP `stdio` servers or binding HTTP MCP endpoints to `0.0.0.0` without validating `Origin`.
- **Implemented Mitigation**: `src/utils/logger.ts` routes 100% of diagnostic logs to `process.stderr` (`0` stdout bytes in verify `[5]`). `src/mcp/httpServer.ts` binds strictly to `127.0.0.1` and enforces `validateLoopbackOrigin`, rejecting `Origin: https://evil.example` with **`HTTP 403 Forbidden`** (verify `[2]` and `evidence/07_http_403_origin_and_agents_md.png`).

### AF-08: Synthetic `googleMapsKey` Fixture Length vs. Strict `{35}` Regex Boundary
- **Observation**: In `demo-fixtures/sample-config.ts`, `googleMapsKey` (`'AIzaSyDemoFakeKeyForHomework2ScannerTest12345'`) has 41 chars after `AIza`, so the spec-standard regex `/\bAIza[0-9A-Za-z\-_]{35}\b/g` does not match it. Both the fixture and regex were intentionally left untouched. `scan_env_secrets` still detects 5 masked findings across `ENV_HYGIENE`, `AST`, and `REGEX` (`evidence/hw5_01_tool1_scan_env_secrets_readonly.png`).

### AF-09: Legacy `server.tool(...)` Omitting Machine-Readable `readOnlyHint` & `structuredContent` *(HW5)*
- **Issue Observed**: The inherited HW2 `src/mcp/createServer.ts` used deprecated `server.tool(...)` calls that returned only text `content` blocks and exposed no machine-readable safety annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`) on `tools/list`.
- **Implemented Fix (`84271a7`, `195607c`)**:
  - Created `src/tools/auditWcag.ts` exporting `registerWcagTool(server)` and `parseA11ySnapshot()`.
  - Upgraded `src/mcp/createServer.ts` to `mcp-dev-agent-v2@2.0.0`, added `THREE_TOOL_PERMISSION_CONTRACT`, and migrated all 3 tools to `server.registerTool(...)` with explicit `annotations` (`readOnlyHint`: `true`, `true`, `false`) and `structuredContent`.
  - Verified live via `POST http://127.0.0.1:4100/mcp` JSON-RPC `tools/list` (`taskSupport: "forbidden"`, exact `readOnlyHint` flags) and visually in `evidence/hw5_02_tool2_audit_wcag_structured_content.png` and `evidence/hw5_04_mcp_tools_list_permissions_contract.png`.

### AF-10: Strict TypeScript Typing on `structuredContent` & `noUncheckedIndexedAccess` *(HW5)*
- **Risk Identified**: Under `@modelcontextprotocol/sdk` v1.32.3 and `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`), passing typed interfaces without index signatures directly to `structuredContent` (`Record<string, unknown>`) or indexing `headingLevels[i - 1]`/`headingLevels[i]` without narrowing triggers compiler errors.
- **Implemented Prevention (`84271a7`, `195607c`)**: Used plain object spreads (`{ ...result }`, `{ ...proposal, autonomousPolicy: 'BLOCKED_UNTIL_USER_APPROVAL', readOnlyHint: false }`) and guarded/asserted heading-level indices (`headingLevels[i - 1]!`, `headingLevels[i]!`) in `parseA11ySnapshot()`. Passed `npm run typecheck` with `0` errors across every commit.

### AF-11: Clipped `<pre>` Output (`max-height: 360px`) Hiding Critical Fields in Screenshots *(HW5)*
- **Issue Observed**: The inherited `public/index.html` stylesheet restricted `#output` to `pre { max-height: 360px; }`, which would clip Tool 3 (`propose_a11y_patch`, `readOnlyHint: false`, `BLOCKED`) in `/api/governance` and `ariaTreeSnapshot` in `/api/tools/audit-wcag` behind an inner scrollbar during full-page screenshot captures.
- **Implemented Fix (`c43a58e`)**: Updated `pre` in `public/index.html` to `max-height: none;`. Visually confirmed all 4 HW5 screenshots (`ff0b210`) display full, unclipped JSON payloads with 4 unique SHA-256 hashes.

### AF-12: Streamable HTTP `Accept` Header & REST vs. MCP `violationCount` Merging *(HW5)*
- **Protocol Detail**: `StreamableHTTPServerTransport` rejects `POST /mcp` JSON-RPC calls unless clients send `Accept: application/json, text/event-stream`. Live verification included that header and confirmed SSE JSON-RPC responses for all 3 tools.
- **Surface Distinction**: In `src/mcp/httpServer.ts`, `POST /api/tools/audit-wcag` returns the raw DOM `result.violationCount` (`7`) alongside `snapshotIssuesCount` (`1`) inside `structuredContent`, whereas the MCP tool `registerWcagTool` in `src/tools/auditWcag.ts` merges deduplicated `parseA11ySnapshot` issues into `mergedViolations` before computing `violationCount`. Documented so evaluators do not confuse the two endpoints' counts.

---

## 3. Residual Risks & Production Hardening Recommendations (`AF-13`)

1. **In-Memory `pendingProposals` Store & Unauthenticated Approval Endpoint (`src/tools/proposeA11yPatch.ts`, `src/mcp/httpServer.ts`)**:
   - *Recommendation*: Persist proposals in durable storage with TTL eviction, audit logs, and authenticated reviewer/CSRF tokens outside local single-user demos.
2. **Regex-Based HTML Remediation (`src/tools/proposeA11yPatch.ts`)**:
   - *Recommendation*: Migrate `generateAccessibleContent()` to an AST transformer (TypeScript Compiler API / unified rehype) for arbitrary HTML/JSX/TSX repositories.
3. **Stateless HTTP Transport & Absent `Origin` Allowance (`src/mcp/httpServer.ts`)**:
   - *Recommendation*: Enforce session tracking and Bearer/mTLS authentication if ever exposed beyond `127.0.0.1` loopback.
4. **Unbounded Playwright Browser Concurrency & SSRF Surface (`src/tools/auditWcagRoute.ts`)**:
   - *Recommendation*: Add a target hostname allowlist, concurrency semaphore/browser pooling, and rate limiting before multi-user deployment.
5. **Dependency Advisories & `esbuild` Postinstall Notice (`package-lock.json`)**:
   - *Recommendation*: Audit and remediate advisories via `npm audit` and explicitly review/approve build-tool install scripts in CI.
6. **Optional Zod `outputSchema` Enforcement (`src/mcp/createServer.ts`, `src/tools/auditWcag.ts`)**:
   - *Current State*: Tools return `structuredContent` without declaring `outputSchema` in `server.registerTool(...)`.
   - *Recommendation*: Add Zod `outputSchema` definitions so the MCP SDK validates runtime tool outputs against the declared contract automatically.
7. **Programmatic `tools/list` Annotation Assertion in `verifyAll.ts` (`src/verify/verifyAll.ts`)**:
   - *Current State*: `tools/list` `annotations.readOnlyHint` (`true`, `true`, `false`) was verified live via `curl`, while `npm run verify` tests Origin `403`, step-15 bound, HITL rejection, secret scan, and `stdio` stderr isolation.
   - *Recommendation*: Add assertion `[6]` to `src/verify/verifyAll.ts` issuing a `POST /mcp` `tools/list` call (with `Accept: application/json, text/event-stream`) and asserting exact `readOnlyHint` values automatically on every run.
