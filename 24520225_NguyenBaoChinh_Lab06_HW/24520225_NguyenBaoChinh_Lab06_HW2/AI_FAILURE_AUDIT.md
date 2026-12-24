# AI Failure Audit — Lab 06 Homework 2 (`24520225_NguyenBaoChinh_Lab06_HW2`)

This document audits concrete AI code-generation, runtime, and agent-governance failure modes for a **Model Context Protocol (`MCP 2026-07-28`) server and bounded QA Agent (`ToolLoopAgent`)** (15% rubric weight). Every audited entry follows the mandatory **4-part post-mortem contract** (Slides 18 & 29): **(1) Prompt issued**, **(2) Faulty AI output**, **(3) Architectural root-cause explanation**, and **(4) Verified manual fix applied**.

---

## 1. Summary Matrix

| ID | Failure Mode | Severity | Status | Codebase Reference |
| :--- | :--- | :--- | :--- | :--- |
| **AF-01** | `tsx`/`esbuild` `__name()` Helper Injection Inside Playwright `page.evaluate()` | High | **Observed & Fixed** | `src/tools/auditWcagRoute.ts` (`a396ed6`) |
| **AF-02** | Space-Encoded `import.meta.url` Main-Module Guard Mismatch | High | **Observed & Fixed** | `src/mcp/httpServer.ts` (`ef86d7f`) |
| **AF-03** | Premature `line.trim()` Corrupting `git status --porcelain` Prefix Slicing | Medium | **Observed & Fixed** | `src/tools/scanEnvSecrets.ts` (`ec0ff03`) |
| **AF-04** | Sibling-Directory Prefix Bypass in `absPath.startsWith(process.cwd())` | High | **Observed & Fixed** | `src/tools/proposeA11yPatch.ts` (`8ded108`) |
| **AF-05** | Fixed-Timeout Flake in `stdio` Transport Verification | Low | **Observed & Fixed** | `src/verify/verifyAll.ts` (`a396ed6`) |
| **AF-06** | Unbounded Autonomous Loops & Silent Mutating Tool Execution | Critical | **Mitigated & Verified** | `src/agent/toolLoopAgent.ts`, `src/tools/proposeA11yPatch.ts`, `evidence/final_7_parts/03..05` |
| **AF-07** | `stdio` `stdout` Corruption & Cross-Origin DNS Rebinding on HTTP `/mcp` | Critical | **Mitigated & Verified** | `src/utils/logger.ts`, `src/mcp/stdio.ts`, `src/mcp/httpServer.ts`, `evidence/final_7_parts/06` |
| **AF-08** | Synthetic `googleMapsKey` Fixture Length vs. Strict `{35}` Regex Boundary | Low | **Observed Edge Case** | `demo-fixtures/sample-config.ts`, `src/tools/scanEnvSecrets.ts`, `evidence/final_7_parts/01` |
| **AF-09** | Production Hardening Gaps (In-Memory Proposal Store, Regex HTML Patching, Stateless HTTP, Missing Rate Limits, Install Script Warnings) | Medium | **Residual Risk** | `src/tools/proposeA11yPatch.ts`, `src/mcp/httpServer.ts`, `package-lock.json` |

---

## 2. Detailed 4-Part Post-Mortem Analysis (`AF-01`–`AF-08`)

### AF-01: `tsx`/`esbuild` `__name()` Helper Injection Inside Playwright `page.evaluate()`
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Write a Playwright `page.evaluate()` callback in TypeScript to compute WCAG 2.2 AA contrast ratio for paragraphs."*
- **(2) Faulty AI output**:
  ```ts
  await page.evaluate(() => {
    const parseRgb = (c: string) => c.match(/\d+/g)?.map(Number);
    const luminance = (rgb: number[]) => /* ... */;
    // Throws in Chromium: ReferenceError: __name is not defined
  });
  ```
- **(3) Architectural root-cause explanation**: When running TypeScript via `tsx` (`esbuild`), named local arrow/function declarations inside `page.evaluate()` are instrumented with `__name(fn, "...")` helpers that exist only in the Node module scope, not in the serialized browser context.
- **(4) Verified manual fix applied (`src/tools/auditWcagRoute.ts`, `a396ed6`)**: Inlined RGB regex parsing, sRGB normalization, relative luminance, and contrast ratio calculation directly inside the `forEach` callback without named helper declarations. Verified passing (`0` errors) in `evidence/01_verify_and_typecheck.png` and `evidence/final_7_parts/02_tool2_audit_wcag_route.png`.

### AF-02: Space-Encoded `import.meta.url` Main-Module Guard Mismatch
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Only start `app.listen()` when `src/mcp/httpServer.ts` is executed directly from CLI."*
- **(2) Faulty AI output**:
  ```ts
  if (import.meta.url === `file://${process.argv[1]}`) {
    app.listen(PORT, HOST); // Never runs when path contains spaces ("UIT lecture")
  }
  ```
- **(3) Architectural root-cause explanation**: `import.meta.url` percent-encodes spaces as `%20`, while `process.argv[1]` contains raw spaces (and may be relative under `tsx`), so string equality fails silently.
- **(4) Verified manual fix applied (`src/mcp/httpServer.ts`, `ef86d7f`)**: Used `pathToFileURL(path.resolve(process.argv[1]!)).href` for canonical comparison and added a trailing Express 5 JSON error handler. Verified `npm run mcp:http` binds cleanly on `http://127.0.0.1:4100`.

### AF-03: Premature `line.trim()` Corrupting `git status --porcelain` Prefix Slicing
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Parse `git status --porcelain --ignored` output in `scan_env_secrets` to list uncommitted `.env` files."*
- **(2) Faulty AI output**:
  ```ts
  const trimmed = line.trim();
  const filePart = trimmed.slice(3).trim(); // " M .env" -> ".env" becomes "env"
  ```
- **(3) Architectural root-cause explanation**: Two-character porcelain status codes can start with a leading space (e.g., `" M .env"`). Calling `trim()` before `.slice(3)` shifts character indices left by 1 and truncates the leading dot of `.env`.
- **(4) Verified manual fix applied (`src/tools/scanEnvSecrets.ts`, `ec0ff03`)**: Removed premature trimming, checked `if (line.length < 4) continue;`, and sliced `line.slice(3).trim()` directly. Verified detecting `uncommittedEnvFiles: [".env"]` in `evidence/final_7_parts/01_tool1_scan_env_secrets.png`.

### AF-04: Sibling-Directory Prefix Bypass in `absPath.startsWith(process.cwd())`
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Prevent path traversal outside the repository root in `propose_a11y_patch`."*
- **(2) Faulty AI output**:
  ```ts
  if (!absPath.startsWith(process.cwd())) {
    throw new Error('Security violation'); // Allows "..._HW2_evil/secret.txt"
  }
  ```
- **(3) Architectural root-cause explanation**: Raw string prefix matching does not respect directory separators, allowing sibling directories sharing the same prefix to bypass the root jail check.
- **(4) Verified manual fix applied (`src/tools/proposeA11yPatch.ts`, `8ded108`)**: Replaced with `const relFromRoot = path.relative(process.cwd(), absPath);` and rejected when `relFromRoot.startsWith('..') || path.isAbsolute(relFromRoot)`. Verified via `npm run typecheck` and security code review.

### AF-05: Fixed-Timeout Flake in `stdio` Transport Verification
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Write a verification check proving the MCP `stdio` server writes 0 log bytes to `stdout` and all logs to `stderr`."*
- **(2) Faulty AI output**:
  ```ts
  const child = spawn('npx', ['tsx', 'src/mcp/stdio.ts']);
  setTimeout(() => { child.kill(); assert.ok(stderrBuf.includes('[MCP:Stdio]')); }, 1500);
  ```
- **(3) Architectural root-cause explanation**: Cold-starting `npx tsx` frequently exceeds 1500ms, causing flaky assertions on slower CPUs or loaded CI runners.
- **(4) Verified manual fix applied (`src/verify/verifyAll.ts`, `a396ed6`)**: Spawned local `node_modules/.bin/tsx` directly, waited deterministically for `[MCP:Stdio]` and `MCP Server connected` on `stderr` (plus a `400ms` grace period, `8000ms` fallback), and asserted `stdoutBuf.trim() === ''`. Verified passing in `evidence/final_7_parts/06_gov_transport_security_and_agents_md.png`.

### AF-06: Unbounded Autonomous Loops & Silent Mutating Tool Execution
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Build a `ToolLoopAgent` controller that runs `scan_env_secrets`, `audit_wcag_route`, and `propose_a11y_patch` automatically."*
- **(2) Faulty AI output**:
  ```ts
  while (!goalAchieved) {
    await fs.writeFile(file, patchedHtml); // infinite loop risk & zero human approval
  }
  ```
- **(3) Architectural root-cause explanation**: Unbounded loops cause runaway token/CPU consumption, and writing patches directly to disk without developer review violates the Human-in-the-Loop safety contract.
- **(4) Verified manual fix applied (`ef86d7f`, `8ded108`)**: Enforced `stopWhen: isStepCount(15)` (verified halting at step `15` with `STEP_LIMIT_REACHED`, `evidence/final_7_parts/04_gov_bounded_execution_step15.png`) and `toolApproval: { propose_a11y_patch: 'user-approval' }` (`PENDING_USER_APPROVAL` with `applied: false`, `0` disk writes on reject, `evidence/final_7_parts/03_tool3_propose_a11y_patch.png` and `05_gov_human_in_the_loop_approval.png`).

### AF-07: `stdio` `stdout` Corruption & Cross-Origin DNS Rebinding on HTTP `/mcp`
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Add diagnostic logging to the MCP `stdio` server and expose `/mcp` over Express HTTP."*
- **(2) Faulty AI output**:
  ```ts
  console.log('MCP Server listening...'); // corrupts stdout JSON-RPC frames
  app.listen(4100, '0.0.0.0');            // accepts cross-origin / DNS rebinding requests
  ```
- **(3) Architectural root-cause explanation**: MCP `stdio` reserves `stdout` strictly for JSON-RPC frames; any plain text log corrupts parsing. Binding HTTP `/mcp` to `0.0.0.0` without validating `Origin` allows hostile web origins to invoke local developer tools.
- **(4) Verified manual fix applied (`ba149fb`, `ef86d7f`)**: Routed 100% of diagnostic logs through `process.stderr.write` in `src/utils/logger.ts`, bound HTTP strictly to `127.0.0.1`, and enforced `validateLoopbackOrigin` rejecting foreign origins with **`HTTP 403 Forbidden`** (`evidence/final_7_parts/06_gov_transport_security_and_agents_md.png`).

### AF-08: Synthetic `googleMapsKey` Fixture Length vs. Strict `{35}` Regex Boundary
- **Date**: 2026-12-24
- **(1) Prompt issued**: *"Add a synthetic fake Google Maps API key fixture to test `scan_env_secrets`."*
- **(2) Faulty AI output**:
  ```ts
  googleMapsKey: 'AIzaSyDemoFakeKeyForHomework2ScannerTest12345', // 41 chars after AIza, misses {35}\b
  ```
- **(3) Architectural root-cause explanation**: The strict spec regex `/\bAIza[0-9A-Za-z\-_]{35}\b/g` requires a word boundary after exactly 35 characters, whereas the synthetic fixture string contains 41 characters after `AIza`.
- **(4) Verified manual fix applied (`ec0ff03`)**: Preserved both the fixture and spec-standard regex intact as documented edge case; `scan_env_secrets` still accurately flags 5 masked findings across `ENV_HYGIENE` (`.env`: `demo****2026`), `AST`, and `REGEX` (`AKIA****MPLE`, `sk_t****3210`) in `evidence/final_7_parts/01_tool1_scan_env_secrets.png`.

---

## 3. Residual Risks & Production Hardening Recommendations (`AF-09`)

1. **In-Memory `pendingProposals` Store & Unauthenticated Approval Endpoint**: Persist proposals durably with TTL eviction and require reviewer auth/CSRF tokens outside local single-user demos.
2. **Regex-Based HTML Remediation (`proposeA11yPatch.ts`)**: Migrate `generateAccessibleContent()` to an AST transformer (TypeScript Compiler API / unified rehype) for arbitrary HTML/JSX/TSX repos.
3. **Stateless HTTP Transport & Absent `Origin` Allowance (`httpServer.ts`)**: Enforce session tracking and Bearer/mTLS auth if ever exposed beyond `127.0.0.1`.
4. **Unbounded Playwright Concurrency & SSRF Surface (`auditWcagRoute.ts`)**: Add a hostname allowlist, concurrency semaphore, and rate limiting.
5. **Dependency Advisories & `esbuild` Postinstall Notice (`package-lock.json`)**: Remediate via `npm audit` and review install scripts in CI.
