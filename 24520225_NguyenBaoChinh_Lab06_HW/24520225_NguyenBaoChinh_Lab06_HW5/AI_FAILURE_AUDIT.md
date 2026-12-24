# AI Failure Audit — Lab 06 Homework 2 (`24520225_NguyenBaoChinh_Lab06_HW2`)

This document audits common AI code-generation, runtime, and agent-governance failure modes for a **Model Context Protocol (`MCP 2026-07-28`) server and bounded QA Agent (`ToolLoopAgent`)**. It records every real discrepancy observed and resolved in this repository, verified security/governance mitigations, and residual risks requiring production hardening.

---

## 1. Summary Matrix

| ID | Failure Mode | Severity | Status | Codebase Reference |
| :--- | :--- | :--- | :--- | :--- |
| **AF-01** | `tsx`/`esbuild` `__name()` Helper Injection Inside Playwright `page.evaluate()` | High | **Observed & Fixed** | `src/tools/auditWcagRoute.ts` (`a396ed6`) |
| **AF-02** | Space-Encoded `import.meta.url` Main-Module Guard Mismatch | High | **Observed & Fixed** | `src/mcp/httpServer.ts` (`ef86d7f`) |
| **AF-03** | Premature `line.trim()` Corrupting `git status --porcelain` Prefix Slicing | Medium | **Observed & Fixed** | `src/tools/scanEnvSecrets.ts` (`ec0ff03`) |
| **AF-04** | Sibling-Directory Prefix Bypass in `absPath.startsWith(process.cwd())` | High | **Observed & Fixed** | `src/tools/proposeA11yPatch.ts` (`8ded108`) |
| **AF-05** | Fixed-Timeout Flake in `stdio` Transport Verification | Low | **Observed & Fixed** | `src/verify/verifyAll.ts` (`a396ed6`) |
| **AF-06** | Unbounded Autonomous Loops & Silent Mutating Tool Execution | Critical | **Mitigated & Verified** | `src/agent/toolLoopAgent.ts`, `src/tools/proposeA11yPatch.ts`, `evidence/04..06` |
| **AF-07** | `stdio` `stdout` Corruption & Cross-Origin DNS Rebinding on HTTP `/mcp` | Critical | **Mitigated & Verified** | `src/utils/logger.ts`, `src/mcp/stdio.ts`, `src/mcp/httpServer.ts`, `evidence/01,07` |
| **AF-08** | Synthetic `googleMapsKey` Fixture Length vs. Strict `{35}` Regex Boundary | Low | **Observed Edge Case** | `demo-fixtures/sample-config.ts`, `src/tools/scanEnvSecrets.ts`, `evidence/02` |
| **AF-09** | Production Hardening Gaps (In-Memory Proposal Store, Regex HTML Patching, Stateless HTTP, Missing Rate Limits, Install Script Warnings) | Medium | **Residual Risk** | `src/tools/proposeA11yPatch.ts`, `src/mcp/httpServer.ts`, `package-lock.json` |

---

## 2. Detailed Analysis of Mitigated & Fixed Failure Modes

### AF-01: `tsx`/`esbuild` `__name()` Helper Injection Inside Playwright `page.evaluate()`
- **Issue Observed**: On the first run of `npm run verify`, `runAuditWcagRoute()` failed inside headless Chromium with:
  `page.evaluate: ReferenceError: __name is not defined`.
- **Root Cause**: When executing TypeScript via `tsx` (`esbuild`), named local arrow/function declarations inside `page.evaluate()` (`parseRgb`, `luminance`, `contrastRatio`) are instrumented with `__name(fn, "...")` metadata helpers that exist in the transformed module scope, not in the browser evaluation context.
- **Implemented Fix (`src/tools/auditWcagRoute.ts`, commit `a396ed6`)**: Inlined the RGB regex parsing, sRGB normalization, relative luminance, and contrast ratio calculation directly inside the `page.evaluate()` body and `forEach` callback with zero named helper functions. Verified passing (`0` errors) in `evidence/01_verify_and_typecheck.png` and `evidence/03_audit_wcag_playwright_aria_tree.png`.

### AF-02: Space-Encoded `import.meta.url` Main-Module Guard Mismatch
- **Issue Observed**: Standard template checks such as `if (import.meta.url === \`file://${process.argv[1]}\`)` silently fail to start the Express server when the workspace path contains spaces (here, `UIT lecture`), because `import.meta.url` percent-encodes spaces as `%20` while `process.argv[1]` does not (and may also be relative under `tsx`).
- **Implemented Fix (`src/mcp/httpServer.ts`, commit `ef86d7f`)**: Imported `pathToFileURL` from `'node:url'` and replaced the guard with:
  ```ts
  const isMainModule =
    Boolean(process.argv[1]) &&
    import.meta.url === pathToFileURL(path.resolve(process.argv[1]!)).href;
  ```
  Also appended a trailing Express 5 JSON error-handling middleware so rejected async handlers return clean JSON error payloads.

### AF-03: Premature `line.trim()` Corrupting `git status --porcelain` Prefix Slicing
- **Issue Observed**: Calling `const trimmed = line.trim(); const filePart = trimmed.slice(3).trim();` strips the leading space of two-character porcelain status codes such as `" M .env"` or `"!! .env"`, causing `.slice(3)` to chop off the first character of the filename (turning `".env"` into `"env"`).
- **Implemented Fix (`src/tools/scanEnvSecrets.ts`, commit `ec0ff03`)**: Removed premature trimming inside `detectUncommittedEnvFiles()`, checking `if (line.length < 4) continue;` and extracting `line.slice(3).trim()` directly. Verified detecting `uncommittedEnvFiles: [".env"]` in `evidence/02_scan_env_secrets_ast_regex.png`.

### AF-04: Sibling-Directory Prefix Bypass in `absPath.startsWith(process.cwd())`
- **Issue Observed**: A naive `absPath.startsWith(process.cwd())` check accepts sibling paths sharing the same string prefix (for example, `.../24520225_NguyenBaoChinh_Lab06_HW2_evil/secret.txt` passes a prefix match against `.../24520225_NguyenBaoChinh_Lab06_HW2`).
- **Implemented Fix (`src/tools/proposeA11yPatch.ts`, commit `8ded108`)**: Replaced the check with canonical relative path validation:
  ```ts
  const relFromRoot = path.relative(process.cwd(), absPath);
  if (relFromRoot.startsWith('..') || path.isAbsolute(relFromRoot)) {
    throw new Error('Security violation: filePath must remain inside the repository root.');
  }
  ```

### AF-05: Fixed-Timeout Flake in `stdio` Transport Verification
- **Issue Observed**: Spawning `npx tsx src/mcp/stdio.ts` with a hard `1500ms` timer can flake on cold starts or slower CPUs, and `npx` adds extra startup latency.
- **Implemented Fix (`src/verify/verifyAll.ts`, commit `a396ed6`)**: Spawned the local binary `node_modules/.bin/tsx` directly, waited for both `[MCP:Stdio]` and `MCP Server connected` on `stderr` (plus a `400ms` grace period, with an `8000ms` fallback timeout), and asserted `stdoutBuf.trim() === ''`. Verified passing in `evidence/01_verify_and_typecheck.png`.

### AF-06: Unbounded Autonomous Loops & Silent Mutating Tool Execution
- **Common AI Failure**: Generating agent loops without deterministic step ceilings or letting mutating tools write directly to disk without human review.
- **Implemented Mitigation**:
  - `ToolLoopAgent` strictly checks `stopWhen: isStepCount(15)` prior to every step and halts deterministically with `STEP_LIMIT_REACHED` (`evidence/06_bounded_execution_step15.png`).
  - `propose_a11y_patch` enforces `toolApproval: { propose_a11y_patch: 'user-approval' }`, staging Unified Diffs as `PENDING_USER_APPROVAL` (`applied: false`) in `evidence/04_hitl_approval_gate_pending_diff.png`.
  - Automated check `[4]` in `src/verify/verifyAll.ts` confirms rejecting a patch yields **0 disk modifications**; approving in `evidence/05_hitl_approved_and_reaudit_pass.png` drops WCAG violations from `7` to `0` (`passed: true`), after which `demo-fixtures/flawed-card.html` is restored with `git checkout -- demo-fixtures/flawed-card.html`.

### AF-07: `stdio` `stdout` Corruption & Cross-Origin DNS Rebinding on HTTP `/mcp`
- **Common AI Failure**: Using `console.log()` in MCP `stdio` servers (corrupting JSON-RPC frames) or binding HTTP MCP endpoints to `0.0.0.0` without validating `Origin` headers (exposing local developer tools to DNS rebinding and CSRF).
- **Implemented Mitigation**:
  - `src/utils/logger.ts` writes 100% of diagnostic logs to `process.stderr`; check `[5]` proves `0` log bytes on `stdout`.
  - `src/mcp/httpServer.ts` binds strictly to `127.0.0.1` and enforces `validateLoopbackOrigin` on `/mcp` and `/api/*`. Both `verifyAll.ts` check `[2]` and `curl` in `evidence/07_http_403_origin_and_agents_md.png` verify `Origin: https://evil.example` returns **`HTTP/1.1 403 Forbidden`**.

### AF-08: Synthetic `googleMapsKey` Fixture Length vs. Strict `{35}` Regex Boundary
- **Observation**: In `demo-fixtures/sample-config.ts`, `googleMapsKey` is set to `'AIzaSyDemoFakeKeyForHomework2ScannerTest12345'`, which has **41 characters** after `AIza`. Because the `Google / Firebase API Key` regex (`/\bAIza[0-9A-Za-z\-_]{35}\b/g`) requires a word boundary after exactly 35 characters, that synthetic value did not trigger a match in `evidence/02_scan_env_secrets_ast_regex.png`.
- **Disposition**: Both the fixture and the spec-standard 35-character regex were left untouched to stay faithful to the assignment specification. `scan_env_secrets` still detected 5 masked findings across `ENV_HYGIENE` (`.env`: `demo****2026`), `AST` (`AKIA****MPLE`, `sk_t****3210`), and `REGEX` (`AKIA****MPLE`, `sk_t****3210`).

---

## 3. Residual Risks & Production Hardening Recommendations (`AF-09`)

1. **In-Memory `pendingProposals` Store & Unauthenticated Approval Endpoint (`src/tools/proposeA11yPatch.ts`, `src/mcp/httpServer.ts`)**:
   - *Current State*: Proposals live in a process-local `Map` with no TTL eviction, audit trail persistence, or authenticated approver identity on `POST /api/patches/:proposalId/decision`.
   - *Recommendation*: Persist proposals in durable storage with expiration timestamps and require authenticated reviewer tokens / CSRF tokens outside local single-user demos.
2. **Regex-Based HTML Remediation (`src/tools/proposeA11yPatch.ts`)**:
   - *Current State*: `generateAccessibleContent()` uses targeted regex replacements suited to the HTML fixture (`demo-fixtures/flawed-card.html`).
   - *Recommendation*: For arbitrary production HTML, JSX, or TSX codebases, migrate patch synthesis to an AST transformer (TypeScript Compiler API / unified rehype) to avoid fragile regex edge cases.
3. **Stateless HTTP Transport & Absent `Origin` Allowance (`src/mcp/httpServer.ts`)**:
   - *Current State*: `POST /mcp` creates a stateless `StreamableHTTPServerTransport({ sessionIdGenerator: undefined })` per request and allows requests without an `Origin` header for local CLI tooling.
   - *Recommendation*: Enforce session tracking and Bearer authentication/mTLS if the server is ever moved beyond `127.0.0.1` loopback.
4. **Unbounded Playwright Browser Concurrency (`src/tools/auditWcagRoute.ts`)**:
   - *Current State*: Each `audit_wcag_route` invocation launches and closes a fresh Chromium instance with no rate limit or concurrency queue, and accepts any valid `http://`/`https://` URL (SSRF risk if exposed remotely).
   - *Recommendation*: Add an allowlist of target hostnames, concurrency semaphore/pooling, and request rate limiting before running in shared environments.
5. **Dependency Advisories & `esbuild` Postinstall Notice (`package-lock.json`)**:
   - *Current State*: `npm install` reported `2 vulnerabilities (1 low, 1 high)` and an `allow-scripts` notice for `esbuild@0.28.2` (`postinstall: node install.js`).
   - *Recommendation*: Review and remediate advisories via `npm audit` and explicitly approve or lock build-tool install scripts in CI.
