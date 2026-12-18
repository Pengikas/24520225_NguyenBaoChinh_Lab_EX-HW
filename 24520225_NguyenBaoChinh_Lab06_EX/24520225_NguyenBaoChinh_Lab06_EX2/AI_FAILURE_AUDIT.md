# AI Failure Audit — Lab 06 Exercise 2 (`24520225_NguyenBaoChinh_Lab06_EX2`)

This document audits common AI code-generation failure modes for **MCP v2 Servers (Stdio + Streamable HTTP)**, **Browser QA Agents (`ToolLoopAgent`)**, and **`@google/genai` MCP integration**, cross-checked against the actual codebase in `src/mcp/` and `src/agent/`, real SDK discrepancies identified and fixed against installed 2026 packages, and residual risks for production hardening.

---

## 1. Summary Matrix

| ID | AI Failure Mode | Severity | Status | Codebase Reference |
| :--- | :--- | :--- | :--- | :--- |
| **AF-01** | Legacy MCP v1 SDK Hallucination (`@modelcontextprotocol/sdk`, `server.tool()`) | Critical | **Mitigated** | `package.json`, `src/mcp/server.ts`, `src/mcp/stdio.ts`, `src/mcp/http.ts` |
| **AF-02** | Hallucinated MCP Client Subpath (`@modelcontextprotocol/client/streamableHttp`) | Critical | **Observed & Fixed** | `src/agent/mcpConnections.ts`, `src/agent/geminiMcpRunner.ts` |
| **AF-03** | Stdio JSON-RPC Stream Corruption (`stdout` logging) & Unhandled Tool Crashes | Critical | **Mitigated & Verified** | `src/mcp/logger.ts`, `src/mcp/server.ts`, `src/mcp/stdio.ts` |
| **AF-04** | Insecure Streamable HTTP (`0.0.0.0`, missing Origin `403`, DNS Rebinding, late `close` hook) | Critical | **Observed & Fixed** | `src/mcp/http.ts` |
| **AF-05** | Path Traversal Prefix-Collision (`resolved.startsWith(process.cwd())`) | High | **Observed & Fixed** | `src/mcp/server.ts` (`resolveWorkspacePath`), `src/agent/qaAgent.ts` |
| **AF-06** | Unbounded Loop (`maxSteps`) & Broken AI SDK v7 `toolApproval` Flow | Critical | **Observed & Fixed** | `src/agent/qaAgent.ts` (`isStepCount(20)`, `toolApproval`, `ToolApprovalResponse` loop) |
| **AF-07** | `@google/genai` `mcpToTool` Redundant `await` & Optional Peer Dependency Confusion | Medium | **Observed & Fixed** | `src/agent/geminiMcpRunner.ts`, `package.json` |
| **AF-08** | TypeScript 7 Strict & Union Narrowing Pitfalls (`TS2591`, `TS2339`) | Medium | **Observed & Fixed** | `tsconfig.json` (`types: ["node"]`), `src/agent/qaAgent.ts` |
| **AF-09** | Production Hardening Gaps (unexecuted live Gemini calls, symlink `realpath`, regex heuristics, LCP/INP traces, `npx @latest`, cumulative step budget) | Medium | **Residual Risk** | `.env`, `src/mcp/server.ts`, `src/agent/qaAgent.ts`, `.mcp.json`, `src/agent/mcpConnections.ts` |

---

## 2. Detailed Analysis of Mitigated & Fixed Failure Modes

### AF-01: Legacy MCP v1 SDK Hallucination (`@modelcontextprotocol/sdk`)
- **Common AI Failure**: Installing legacy `@modelcontextprotocol/sdk` v1, calling deprecated `server.tool(...)` with raw shapes or Zod v3, violating the MCP v2 split-package architecture.
- **Implemented Fix**:
  - `package.json` uses `@modelcontextprotocol/server@2.6.0`, `@modelcontextprotocol/node@2.1.3`, `@modelcontextprotocol/client@2.6.0`, and `zod@4.6.7` (`grep -c "@modelcontextprotocol/sdk" package.json` = `0`).
  - `src/mcp/server.ts` registers all 3 tools via `server.registerTool(name, { description, inputSchema, outputSchema }, handler)` with `z.object(...)` from `'zod/v4'`.

### AF-02: Hallucinated Subpath Export `@modelcontextprotocol/client/streamableHttp`
- **Issue Observed in Package Inspection (`npm view @modelcontextprotocol/client exports`)**:
  - The initial draft imported `StreamableHTTPClientTransport` from `'@modelcontextprotocol/client/streamableHttp'`, which **does not exist** in `@modelcontextprotocol/client@2.6.0` (only `.` and `./stdio` are exported).
- **Implemented Fix**:
  - Both `src/agent/mcpConnections.ts` and `src/agent/geminiMcpRunner.ts` import `Client` and `StreamableHTTPClientTransport` directly from `'@modelcontextprotocol/client'`, and `StdioClientTransport` from `'@modelcontextprotocol/client/stdio'`.

### AF-03: Stdio JSON-RPC Stream Corruption & Unhandled Tool Crashes
- **Common AI Failure**: Calling `console.log(...)` inside a `stdio` MCP server, corrupting JSON-RPC framing on `stdout`, or letting `fs.readFile` throw unhandled exceptions.
- **Implemented Fix**:
  - `src/mcp/logger.ts` implements `logStderr()` writing solely via `process.stderr.write(...)`.
  - `src/mcp/server.ts` catches workspace-escape and filesystem errors, returning `{ isError: true, content: [{ type: 'text', text }] }` via `createErrorFrame()`.
  - Verified live via `StdioClientTransport` (`stderr: 'pipe'`): `listTools()` returned all 3 tools, `stderr` captured `[INFO]`, `stdout` remained valid JSON-RPC, and missing files / `../outside.txt` returned `isError: true`.

### AF-04: Insecure Streamable HTTP (`0.0.0.0`, Missing Origin `403`, DNS Rebinding, Late `close` Listener)
- **Common AI Failure**:
  - Binding `0.0.0.0`, omitting `Origin` validation (or returning `401`/`404` instead of `403`), skipping `Host` validation (DNS rebinding risk), checking `req.url !== '/mcp'` without URL parsing, or attaching `res.on('close', ...)` **after** `await transport.handleRequest(req, res)`.
- **Implemented Fix (`src/mcp/http.ts`)**:
  - Binds strictly to `HOST = '127.0.0.1'`.
  - Enforces `isOriginAllowed(req.headers.origin)` -> HTTP `403` JSON `{"error":"Forbidden: Invalid Origin header"}` (verified with `curl` sending `Origin: https://evil.example.com`).
  - Applies `localhostHostValidation()` from `@modelcontextprotocol/node`.
  - Parses pathname via `new URL(req.url ?? '/', ...).pathname !== '/mcp'` -> HTTP `404`.
  - Registers `res.on('close', () => { void transport.close(); void server.close(); })` **before** `await transport.handleRequest(req, res)`.

### AF-05: Path Traversal Prefix-Collision Bug
- **Issue Observed**: Checking `resolved.startsWith(process.cwd())` can be bypassed by a sibling directory sharing a prefix (e.g., `../24520225_NguyenBaoChinh_Lab06_EX2_backup/secret.txt`).
- **Implemented Fix**: Both `src/mcp/server.ts` and `src/agent/qaAgent.ts` implement `resolveWorkspacePath()` using `path.relative(root, resolved)` and reject paths where `rel.startsWith('..') || path.isAbsolute(rel)`.

### AF-06: Unbounded Loop & Broken AI SDK v7 `toolApproval` Flow
- **Issue Observed Against `ai@7.1.14`**:
  - AI drafts often emit removed `maxSteps` or place `rl.question(...)` inside `applyPatch.execute` without handling paused approval states. In AI SDK v7, `toolApproval: { applyPatch: 'user-approval' }` **pauses** `qaAgent.generate()` before `execute` runs and returns `tool-approval-request` parts in `result.content`. Without a continuation loop, `applyPatch.execute` would never execute after approval.
- **Implemented Fix (`src/agent/qaAgent.ts`)**:
  - Configures `stopWhen: isStepCount(20)` and `toolApproval: { applyPatch: 'user-approval' }`.
  - Maintains `messages: ModelMessage[]`, inspects `result.content` for manual `tool-approval-request` parts (`!part.isAutomatic`), prompts via `readline/promises`, appends `result.responseMessages` and `{ role: 'tool', content: approvals }` (`ToolApprovalResponse[]`), and invokes the next `qaAgent.generate({ messages })` turn. `applyPatch.execute` performs workspace validation and `fs.writeFile`.

### AF-07: `@google/genai` `mcpToTool` & Optional Peer Dependency Confusion
- **Issue Observed**: Drafts often write `await mcpToTool(mcpClient)`, whereas `@google/genai@3.11.1` defines `mcpToTool(...args)` synchronously returning `CallableTool` and checking `typeof client.listTools === 'function'`. `@modelcontextprotocol/sdk` is marked as an optional peer dependency.
- **Implemented Fix (`src/agent/geminiMcpRunner.ts`)**: Uses `tools: [mcpToTool(mcpClient)]` synchronously with `Client` from `@modelcontextprotocol/client@2.6.0` and keeps `@modelcontextprotocol/sdk` uninstalled.

### AF-08: TypeScript 7 Strict & Discriminated Union Narrowing Pitfalls
- **Errors Caught During First `npm run typecheck`**:
  - `TS2591` (`Cannot find name 'process'` / `'node:fs/promises'`): `typescript@7.1.2` requires explicit `"types": ["node"]` in `tsconfig.json`.
  - `TS2339` (`Property 'toolCall' does not exist on type 'ContentPart<...>'`): `result.content.filter(...)` without a type predicate did not narrow the union.
- **Implemented Fix**: Added `"types": ["node"]` to `tsconfig.json` and replaced `.filter()` with a `for (const part of result.content)` loop guarded by `if (part.type !== 'tool-approval-request' || part.isAutomatic) continue;`, achieving exit code `0` for `npm run typecheck` and `npm run build`.

---

## 3. Residual Risks & Production Hardening Recommendations (`AF-09`)

1. **Live LLM & Browser QA Execution Not Yet Run (`src/agent/qaAgent.ts`, `src/agent/geminiMcpRunner.ts`)**:
   - *Current State*: `.env` holds placeholder API keys (`your_gemini_api_key`) and no target web app is running on `TARGET_APP_URL`. Both agent scripts passed `tsc --noEmit` and `tsc` compilation, but have not yet been executed live against Gemini API or headless `@playwright/mcp` / `chrome-devtools-mcp`.
   - *Recommendation*: Populate real API keys in `.env`, launch a target app at `TARGET_APP_URL`, and run end-to-end tests with `npm run agent:qa` and `npm run agent:gemini`.
2. **Symlink Escape Inside Workspace (`src/mcp/server.ts`, `src/agent/qaAgent.ts`)**:
   - *Current State*: `resolveWorkspacePath()` blocks `../` and sibling-prefix escapes via `path.resolve()`, but does not resolve symlinks via `fs.realpath()`.
   - *Recommendation*: Resolve `fs.realpath()` on both the workspace root and target file (or parent directory when creating new files) before checking `path.relative()`.
3. **Regex Heuristics in `check_env_leaks` and `audit_wcag_buttons` (`src/mcp/server.ts`)**:
   - *Current State*: Secret detection and `<div onClick>` / `<button>` checks use regex patterns, which can miss multiline JSX edge cases or flag examples in comments.
   - *Recommendation*: Replace regex heuristics with AST parsing (TypeScript Compiler API / ESLint `jsx-a11y`) and entropy-based secret scanning for CI/production use.
4. **LCP/INP Trace Collection Scope in `devtools_audit` (`src/agent/qaAgent.ts`)**:
   - *Current State*: `devtools_audit` currently calls `navigate_page`, `list_console_messages`, and `list_network_requests` on `chrome-devtools-mcp`; it does not invoke dedicated performance trace tools (`performance_start_trace` / `performance_stop_trace`).
   - *Recommendation*: Inspect the exposed tool list of `chrome-devtools-mcp@1.17.0` and add trace start/stop calls if raw Core Web Vitals metrics are required.
5. **Runtime `npx -y ...@latest` Invocations (`.mcp.json`, `src/agent/mcpConnections.ts`)**:
   - *Current State*: Spawning `@playwright/mcp@latest` and `chrome-devtools-mcp@latest` via `npx -y` introduces network/startup overhead and unpinned runtime versions.
   - *Recommendation*: Point to pinned local binaries in `node_modules/.bin/` for deterministic CI/production runs.
6. **Cumulative Step Budget Across Approval Continuations (`src/agent/qaAgent.ts`)**:
   - *Current State*: Each `qaAgent.generate()` call is bounded by `stopWhen: isStepCount(20)`, while the outer continuation loop allows up to `20` turns (`turn < 20`), meaning total steps across multiple manual approvals could exceed 20.
   - *Recommendation*: Track cumulative `result.steps.length` across turns to enforce a global session step budget.
