# Project Rules — Lab 06 Exercise 2 (`24520225_NguyenBaoChinh_Lab06_EX2`)

This document defines the mandatory architectural, security, and coding standards for **`24520225_NguyenBaoChinh_Lab06_EX2`**. All changes in `src/mcp/`, `src/agent/`, and root configuration files must follow these rules.

---

## 1. MCP v2 Split SDK Architecture — Zero Legacy v1 Policy (Exercise 2.1)

- **FORBIDDEN**: Installing or importing `@modelcontextprotocol/sdk` (legacy v1). `package.json` must use the split MCP v2 packages:
  - `@modelcontextprotocol/server` (`McpServer`, `StdioServerTransport` from `@modelcontextprotocol/server/stdio`)
  - `@modelcontextprotocol/node` (`NodeStreamableHTTPServerTransport`, `localhostHostValidation`)
  - `@modelcontextprotocol/client` (`Client`, `StreamableHTTPClientTransport`, `StdioClientTransport` from `@modelcontextprotocol/client/stdio`)
- **REQUIRED**: Register every MCP tool explicitly with `server.registerTool(name, { description, inputSchema, outputSchema }, handler)` using `z.object(...)` schemas imported from `'zod/v4'` (never use deprecated `server.tool(...)` or raw shapes).

---

## 2. Standard I/O (`stderr` Only) Discipline & Error Frame Protocol (Exercise 2.1)

- **FORBIDDEN**: Calling `console.log`, `console.info`, `console.debug`, or `process.stdout.write` anywhere under `src/mcp/`. `stdout` is strictly reserved for `StdioServerTransport` JSON-RPC frames.
- **REQUIRED**: Route all operational logs, warnings, and errors in MCP server code through `logStderr()` (`process.stderr.write(...)`) in `src/mcp/logger.ts`.
- **REQUIRED**: Catch expected runtime errors (missing files, unreadable files, workspace boundary violations) and audit failures inside tool handlers, returning an **Error Frame** via `createErrorFrame()` (`{ isError: true, content: [{ type: 'text', text }] }`) rather than throwing uncaught exceptions that crash the server process.

---

## 3. Streamable HTTP Transport Security (Exercise 2.1)

- **Loopback Binding Only (`127.0.0.1`)**: `httpServer.listen(PORT, '127.0.0.1')` in `src/mcp/http.ts`. **FORBIDDEN**: Binding to `0.0.0.0`.
- **Strict Origin Validation -> HTTP `403`**: Evaluate `req.headers.origin` with `isOriginAllowed()` before routing. Non-browser local clients omitting `Origin` are permitted; when `Origin` is present, it must match `ALLOWED_ORIGINS` (from `MCP_ALLOWED_ORIGINS`) exactly, otherwise log via `logStderr('WARN', ...)` and immediately return HTTP `403` JSON (`Forbidden: Invalid Origin header`).
- **DNS Rebinding Protection**: Enforce `localhostHostValidation()` (`@modelcontextprotocol/node`) on incoming `Host` headers.
- **Strict `/mcp` Routing & Stateless Cleanup**: Parse pathname using `new URL(...)` and return HTTP `404` for any path other than `/mcp`. Register `res.on('close', () => { void transport.close(); void server.close(); })` **before** calling `await transport.handleRequest(req, res)`.

---

## 4. Workspace Boundary Protection (Path Traversal Defense)

- **FORBIDDEN**: Guarding workspace paths with `resolved.startsWith(process.cwd())`, which can be bypassed by sibling directories sharing the same prefix (e.g., `.../Lab06_EX2_other`).
- **REQUIRED**: Validate all file paths through `resolveWorkspacePath(filePath)` using `path.relative(root, resolved)` (rejecting `rel.startsWith('..') || path.isAbsolute(rel)`) in both `src/mcp/server.ts` (file reads/scans) and `src/agent/qaAgent.ts` (disk writes).

---

## 5. Bounded Agentic Loop & Human-in-the-Loop Safeguards (Exercise 2.2)

- **Loop Containment**: `ToolLoopAgent` in `src/agent/qaAgent.ts` must configure `stopWhen: isStepCount(20)`. Never use the removed `maxSteps` option or leave the loop unbounded.
- **Human-in-the-Loop `toolApproval`**:
  - State-mutating tools (`applyPatch`) must be gated with `toolApproval: { applyPatch: 'user-approval' }` (never use deprecated `needsApproval`).
  - In AI SDK v7, `'user-approval'` pauses `qaAgent.generate()` and emits `tool-approval-request` parts in `result.content`. The orchestration loop must inspect manual requests (`!part.isAutomatic`), prompt the developer via CLI (`readline/promises`), append `ToolApprovalResponse` (`role: 'tool'`) along with `result.responseMessages` to `messages`, and re-invoke `qaAgent.generate({ messages })`.
  - Keep system instructions explicit so the agent does not retry a denied tool call.

---

## 6. Browser QA MCP & `@google/genai` Integration (Exercise 2.2)

- **Keep MCP Config Synchronized**: Keep `.mcp.json` (`web-dev-audit`, `playwright`, `chrome-devtools`) aligned with `connectQaMcpServers()` in `src/agent/mcpConnections.ts`, preserving `--headless` flags for `@playwright/mcp` and `chrome-devtools-mcp`.
- **Correct `@modelcontextprotocol/client` v2.6.0 Imports**: Import `Client` and `StreamableHTTPClientTransport` directly from `'@modelcontextprotocol/client'`; import `StdioClientTransport` from `'@modelcontextprotocol/client/stdio'`.
- **Deterministic Teardown**: Always close all MCP clients inside `finally` blocks (`await clients.closeAll()` in `qaAgent.ts`, `await mcpClient.close()` in `geminiMcpRunner.ts`).
- **Synchronous `mcpToTool` Usage**: Pass `mcpToTool(mcpClient)` directly in `config.tools` for `ai.models.generateContent` without `await`, since `mcpToTool` returns a synchronous `CallableTool`.

---

## 7. TypeScript Strict Mode & ESM (`NodeNext`)

- Keep `"type": "module"` in `package.json` and `"module": "NodeNext"`, `"moduleResolution": "NodeNext"`, `"strict": true`, `"noUncheckedIndexedAccess": true`, and `"types": ["node"]` in `tsconfig.json`.
- Include explicit `.js` extensions on all relative imports under `src/` (e.g., `'./logger.js'`, `'./server.js'`, `'./mcpConnections.js'`).
- Use explicit discriminated-union narrowing (such as `for...of` guards over `result.content`) rather than untyped callbacks or type assertions that suppress compiler checks.

---

## 8. Git & Secrets Hygiene

- **Never Commit Secrets or Build Artifacts**: `.env`, `.env.local`, `node_modules/`, `dist/`, and `.DS_Store` must remain in `.gitignore`. Always verify `git status --short` and `git ls-files .env` before committing.
- **Pre-Commit Verification**:
  - Both `npm run typecheck` and `npm run build` must exit `0`.
  - Ensure no background MCP HTTP server processes remain running after manual verification tests.
