# Project Rules — Lab 06 Homework 5 (`24520225_NguyenBaoChinh_Lab06_HW5`)

This document defines the mandatory engineering, MCP v2 Code Contract, transport security, accessibility auditing, UI evidence, and Git hygiene standards for **`24520225_NguyenBaoChinh_Lab06_HW5`**. All changes across `src/`, `public/`, `demo-fixtures/`, `evidence/`, and root governance files must comply with these rules.

---

## 1. TypeScript Strict & ESM Module Standards

- **Strict Compiler Flags (`tsconfig.json`)**: Preserve all strict settings across `src/**/*.ts`:
  - `"strict": true`
  - `"noUncheckedIndexedAccess": true`
  - `"noUnusedLocals": true`
  - `"noUnusedParameters": true`
  - `"noFallthroughCasesInSwitch": true`
- **ESM / `NodeNext` Imports**: Keep `"type": "module"` in `package.json` and use explicit `.js` extensions on all relative TypeScript imports (e.g., `../utils/logger.js`, `../tools/auditWcag.js`).
- **Space-Safe Main-Module Guards**: Never compare `import.meta.url === \`file://${process.argv[1]}\`` directly, because paths containing spaces (such as `UIT lecture`) are percent-encoded in `import.meta.url`. Always use:
  ```ts
  const isMainModule =
    Boolean(process.argv[1]) &&
    import.meta.url === pathToFileURL(path.resolve(process.argv[1]!)).href;
  ```
- **Express 5 Error Handling**: Keep the trailing JSON error middleware in `src/mcp/httpServer.ts` so rejected async route handlers return structured JSON payloads (`{ error: 'INTERNAL_ERROR', message }`) without leaking raw stack traces.

---

## 2. MCP v2 `server.registerTool`, Safety Annotations & Secret Redaction Rules

- **Mandatory `server.registerTool(...)` API**: Register every tool in `src/mcp/createServer.ts` (or modular helpers such as `registerWcagTool(server)` in `src/tools/auditWcag.ts`) using `@modelcontextprotocol/sdk`'s **`server.registerTool(name, config, cb)`**. Do **not** use the deprecated `server.tool(...)` helper.
- **Explicit Tool Annotations & Permission Contract**: Every registered tool must declare machine-readable `annotations` (`readOnlyHint`, `destructiveHint`, `idempotentHint`) synchronized with `THREE_TOOL_PERMISSION_CONTRACT`:
  - `scan_env_secrets`: `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true` (`approval: 'auto'`, autonomous permitted).
  - `audit_wcag_route` *(via `registerWcagTool(server)`)*: `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true` (`approval: 'auto'`, autonomous permitted).
  - `propose_a11y_patch`: `readOnlyHint: false`, `destructiveHint: true`, `idempotentHint: false` (`approval: 'user-approval'`, **BLOCKED** from autonomous execution without explicit human confirmation).
- **Dual Structured Responses (`content` + `structuredContent`)**: Every tool handler must return both a JSON-serialized `content` text block and a plain-object `structuredContent` (using `{ ...result }` spreads when needed to satisfy `Record<string, unknown>` under strict TypeScript).
- **Zod-Validated Contracts**: Pass Zod schemas (`.shape` or `{ url: z.string().url(...) }`) to `server.registerTool` and re-parse arguments via `.parse(args)` inside handlers for multi-field schemas.
- **Zero Raw Secret Leakage**: `scan_env_secrets` must pass every matched literal, AST assignment, and `.env` value through `maskSecret()` (returning at most 4 leading and 4 trailing characters, or `****` for short strings). Raw credentials must never appear in stdout, stderr, logs, JSON responses, or screenshots.
- **Git Porcelain Parsing Safety**: When invoking `git status --porcelain --ignored` in `detectUncommittedEnvFiles()`, never call `line.trim()` before slicing the 2-character status prefix; check `if (line.length < 4) continue;` and slice at index `3` first.

---

## 3. Bounded Autonomous Execution (`ToolLoopAgent`)

- **Mandatory Step Bound**: Every `ToolLoopAgent` instance must configure `stopWhen: isStepCount(15)` and `maxStepsLabel: 'isStepCount(15)'`.
- **Pre-Step Predicate Enforcement**: Check `if (this.config.stopWhen(step))` before executing each step in `runQaWorkflow()` and terminate deterministically with `terminatedReason: 'STEP_LIMIT_REACHED'`.
- **Trace Completeness**: Record every executed step (`step`, `toolName`, `mutating`, `approvalPolicy`, `status`, `summary`, `output`, `timestamp`) in `report.trace`.
- **Regression Test Requirement**: Maintain the `simulateInfiniteSteps: true` probe in `src/verify/verifyAll.ts` proving execution halts strictly at `stepsExecuted === 15`.

---

## 4. Human-in-the-Loop (HITL) Approval Gate

- **Strict Mutation Policy**: Every `ToolLoopAgent` run must declare `toolApproval: { propose_a11y_patch: 'user-approval' }`.
- **Stage Before Mutating**: `createA11yPatchProposal()` in `src/tools/proposeA11yPatch.ts` must:
  - Generate a standard Unified Diff using `createTwoFilesPatch`.
  - Stage the proposal with `status: 'PENDING_USER_APPROVAL'` and `applied: false`.
  - Perform **zero filesystem writes** prior to explicit resolution.
- **Explicit Resolution Only**: Only `resolvePatchProposal(proposalId, 'approve')` may write `proposal.patchedContent` to disk. Rejecting or deferring must leave the target file byte-for-byte unchanged (`git diff` empty).
- **Path-Traversal Containment**: Always resolve and verify target paths using `path.relative(process.cwd(), absPath)` so neither `..` traversal nor sibling-directory prefix spoofing can escape the repository root.
- **No Raw Patched Content Leakage**: Strip `patchedContent` and `absolutePath` from public proposal views returned by `createA11yPatchProposal()`, `resolvePatchProposal()`, and `listPatchProposals()`.

---

## 5. Transport Security Compliance

- **`stdio` Transport (`src/mcp/stdio.ts`)**:
  - **FORBIDDEN**: Calling `console.log()` or writing diagnostics to `process.stdout`.
  - **REQUIRED**: Route all diagnostic, lifecycle, and error logs exclusively through `logStderr()` (`process.stderr.write`), keeping `stdout` strictly clean for MCP JSON-RPC frames.
- **Streamable HTTP Transport (`src/mcp/httpServer.ts`)**:
  - Bind strictly to loopback interface `HOST = '127.0.0.1'` (never `0.0.0.0`).
  - Route `/mcp` and all `/api/*` endpoints through `validateLoopbackOrigin`.
  - Reject any non-loopback `Origin` header (anything whose hostname is neither `'127.0.0.1'` nor `'localhost'`) or malformed `Origin` with **HTTP `403 Forbidden`** (`FORBIDDEN_ORIGIN` / `INVALID_ORIGIN`) to prevent DNS rebinding and cross-site MCP invocation.
  - Clients invoking JSON-RPC `POST /mcp` against `StreamableHTTPServerTransport` must include `Accept: application/json, text/event-stream` and `Content-Type: application/json`.

---

## 6. Playwright, ARIA Snapshot Parsing & WCAG 2.2 AA Auditing Rules

- **Browser Lifecycle Safety**: Always wrap Playwright sessions in `try { ... } finally { await browser.close(); }` in `src/tools/auditWcagRoute.ts` to prevent orphaned Chromium processes.
- **Combined ARIA Snapshot Parsing + DOM Audit**:
  - Capture `page.locator('body').ariaSnapshot()` alongside deterministic DOM and computed-style checks (`html[lang]`, `<main>`, `img[alt]`, clickable `<div>`/`<span>`, icon-only `<button>`, labeled form controls, and paragraph contrast >= `4.5:1`).
  - Pass the captured ARIA tree text through `parseA11ySnapshot()` in `src/tools/auditWcag.ts` to flag unlabeled buttons (`a11y-tree-unlabeled-button`), missing textbox labels (`a11y-tree-missing-label`), and broken heading hierarchy (`a11y-tree-broken-headings`).
  - Merge deduplicated snapshot issues into `structuredContent.violations` inside `registerWcagTool(server)`.
- **`tsx`/`esbuild` `page.evaluate()` Rule**: Do **not** declare named helper functions (`const helper = ...` or `function helper()`) inside callbacks passed to `page.evaluate()`, because `tsx`/`esbuild` may inject `__name(...)` calls that throw `ReferenceError: __name is not defined` in the browser context. Keep evaluation logic inline.

---

## 7. Governance (`AGENTS.md`), UI Evidence & Git Hygiene

- **Authoritative Root Governance**: Keep `AGENTS.md` at the repository root synchronized with all registered MCP tools, safety contracts, and verification commands.
- **Unclipped Console Output**: Keep `pre { max-height: none; }` in `public/index.html` so the **3-Tool Safety Contract** (`mcpServerVersion: "2.0.0"` + Tool 3 `BLOCKED`) and `structuredContent` (`ariaTreeSnapshot`) render completely without inner-scrollbar clipping.
- **Strictly Unique 1-to-1 HW5 Evidence Screenshots**: Maintain 4 distinct, non-shared screenshots in `evidence/` with unique SHA-256 hashes:
  - `hw5_01_tool1_scan_env_secrets_readonly.png` (Tool 1 only)
  - `hw5_02_tool2_audit_wcag_structured_content.png` (Tool 2 only)
  - `hw5_03_tool3_propose_a11y_patch_blocked.png` (Tool 3 HITL block only)
  - `hw5_04_mcp_tools_list_permissions_contract.png` (3-Tool Safety & Permission Contract only)
- **Fixture Restoration**: After running live approval demos that modify `demo-fixtures/flawed-card.html`, restore it immediately with `git checkout -- demo-fixtures/flawed-card.html`. Do not click Approve when capturing `hw5_03`.
- **Secrets & Runtime Files**: Keep `.env`, `.env.local`, `node_modules/`, `dist/`, `*.log`, and `.DS_Store` in `.gitignore`. Never commit real credentials or temporary scratch scripts into the repository.
- **Pre-Commit Verification Gate**: Before finalizing code or documentation changes:
  - `npm run typecheck` exits `0` (0 TypeScript errors).
  - `npm run verify` exits `0` (all 5 automated governance & security checks pass).
- **Focused Commits**: Keep commits cleanly scoped per concern (each HW5 Code Contract module, UI/HTTP upgrade, evidence set, and each engineering doc in its own commit). Do not stage unrelated untracked artifacts.
