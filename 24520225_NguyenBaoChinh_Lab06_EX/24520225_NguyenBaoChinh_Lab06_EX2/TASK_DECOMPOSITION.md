# Task Decomposition — Lab 06 Exercise 2 (`24520225_NguyenBaoChinh_Lab06_EX2`)

Detailed Work Breakdown Structure (WBS) from an empty workspace to completion of **Exercise 2.1**, **Exercise 2.2**, end-to-end verification (`tsc`, `stdio`, `Streamable HTTP` 403/404, git hygiene), and project documentation, mapped to the 5 local git commits.

---

## 1. Phase Overview

| Phase | Scope | Git Commit | Status |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Git init, `.gitignore`, TypeScript Strict & MCP v2 Split SDK + AI SDK + `@google/genai` | `78b4c20` | Done |
| **Phase 1** | Exercise 2.1 (Part A): `stderr` Logger & Custom MCP Server (`registerTool`, `zod/v4`, Error Frames) | `87006d0` | Done |
| **Phase 2** | Exercise 2.1 (Part B): `stdio` Transport & Hardened `Streamable HTTP` Server (`127.0.0.1`, Origin `403`, Host check) | `b871fee` | Done |
| **Phase 3** | Exercise 2.2 (Part A): `.mcp.json` Configuration & MCP Client Connectors (`@playwright/mcp`, `chrome-devtools-mcp`, audit MCP) | `bfe143f` | Done |
| **Phase 4** | Exercise 2.2 (Part B): `ToolLoopAgent` (`isStepCount(20)`, `toolApproval` loop) & `@google/genai` Streamable HTTP Runner | `b06e942` | Done |
| **Phase 5** | Final Verification (`typecheck`, `build`, `stdio` test, HTTP `403`/`404` & client test, `git log`) & Markdown Docs | Working tree (docs) | Done |

---

## 2. Detailed Task Breakdown

### Phase 0 — TypeScript Strict Init & MCP v2 SDK Setup (`78b4c20`)
- **Task 0.1 — Git & `.gitignore`**:
  - Initialized a standalone local repository (`git init`) inside `24520225_NguyenBaoChinh_Lab06_EX2` (isolated from any parent repository).
  - Created `src/mcp`, `src/agent`, and `.gitignore` ignoring `node_modules/`, `dist/`, `.env`, `.env.local`, and `.DS_Store`.
- **Task 0.2 — Install MCP v2 Split SDK & Dependencies**:
  - Ran `npm init -y`.
  - Installed runtime dependencies: `@modelcontextprotocol/server@2.6.0`, `@modelcontextprotocol/node@2.1.3`, `@modelcontextprotocol/client@2.6.0`, `zod@4.6.7`, `ai@7.1.14`, `@ai-sdk/google@4.0.145`, `@google/genai@3.11.1`, and `dotenv@18.0.10`.
  - Installed dev dependencies: `typescript@7.1.2`, `tsx@4.23.16`, `@types/node@26.6.12`, `@playwright/mcp@0.0.88`, and `chrome-devtools-mcp@1.17.0`.
  - Confirmed zero legacy `@modelcontextprotocol/sdk` v1 dependency.
- **Task 0.3 — Configure ESM, Scripts & Strict TypeScript**:
  - Updated `package.json` with `"type": "module"` and scripts `build`, `typecheck`, `mcp:stdio`, `mcp:http`, `agent:qa`, and `agent:gemini`.
  - Created `tsconfig.json` with `strict: true`, `noUncheckedIndexedAccess: true`, `module: "NodeNext"`, `moduleResolution: "NodeNext"`, and `"types": ["node"]`.
- **Task 0.4 — Environment Setup**:
  - Created `.env.example` and copied it to `.env` (`GEMINI_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, `MCP_HTTP_PORT`, `MCP_ALLOWED_ORIGINS`, `TARGET_APP_URL`).
  - Commit 1: `chore: init TypeScript strict project with MCP v2 split SDK, zod v4, AI SDK and @google/genai`.

### Phase 1 — Exercise 2.1 (Part A): `stderr` Logger & Custom MCP Server (`87006d0`)
- **Task 1.1 — Standard I/O Logger (`src/mcp/logger.ts`)**:
  - Implemented `logStderr()` writing ISO-formatted logs exclusively to `process.stderr.write(...)`, keeping `stdout` untouched.
- **Task 1.2 — Custom MCP Server (`src/mcp/server.ts`)**:
  - Implemented `resolveWorkspacePath()` using `path.relative()` to prevent path traversal and sibling-prefix bypasses.
  - Implemented `createErrorFrame()` returning `{ isError: true, content: [{ type: 'text', text }] }`.
  - Registered 3 tools with `server.registerTool(name, { description, inputSchema, outputSchema }, handler)` and `zod/v4`: `inspect_component_file`, `check_env_leaks`, and `audit_wcag_buttons`.
  - Verified `npm run typecheck` (exit `0`).
  - Commit 2: `feat(ex2.1): build custom MCP v2 server with registerTool, zod/v4 schemas and JSON-RPC error frames`.

### Phase 2 — Exercise 2.1 (Part B): `stdio` & Hardened `Streamable HTTP` Transports (`b871fee`)
- **Task 2.1 — Stdio Transport (`src/mcp/stdio.ts`)**:
  - Connected `createWebDevAuditMcpServer()` to `StdioServerTransport` (`@modelcontextprotocol/server/stdio`), logging via `logStderr`.
- **Task 2.2 — Streamable HTTP Security (`src/mcp/http.ts`)**:
  - Configured `NodeStreamableHTTPServerTransport` (`sessionIdGenerator: undefined`) and `localhostHostValidation()` from `@modelcontextprotocol/node`.
  - Bound strictly to `127.0.0.1` (default `PORT` `3030`).
  - Enforced `Origin` validation -> HTTP `403` JSON on mismatch; enforced `/mcp` pathname -> HTTP `404` otherwise.
  - Attached `res.on('close', ...)` cleanup before `await transport.handleRequest(req, res)`.
  - Verified `npm run typecheck` (exit `0`).
  - Commit 3: `feat(ex2.1): add stdio transport and hardened Streamable HTTP server on 127.0.0.1 with 403 Origin check`.

### Phase 3 — Exercise 2.2 (Part A): Browser QA MCP Connectors (`bfe143f`)
- **Task 3.1 — Declare `.mcp.json`**:
  - Configured `web-dev-audit`, `playwright` (`@playwright/mcp@latest --headless`), and `chrome-devtools` (`chrome-devtools-mcp@latest --headless`).
- **Task 3.2 — Client Connectors (`src/agent/mcpConnections.ts`)**:
  - Imported `Client` and `StreamableHTTPClientTransport` from `@modelcontextprotocol/client`, and `StdioClientTransport` from `@modelcontextprotocol/client/stdio`.
  - Implemented `connectQaMcpServers()` and `closeAll()`.
  - Verified `npm run typecheck` (exit `0`).
  - Commit 4: `feat(ex2.2): configure Playwright MCP, Chrome DevTools MCP and custom audit MCP client connectors`.

### Phase 4 — Exercise 2.2 (Part B): `ToolLoopAgent` & `@google/genai` Runner (`b06e942`)
- **Task 4.1 — Verify AI SDK v7 Types (`node_modules/ai/docs/` & `dist/index.d.ts`)**:
  - Confirmed `result.responseMessages`, `result.content` (`tool-approval-request`), `ToolApprovalResponse`, and `ModelMessage`.
- **Task 4.2 — Bounded Self-Healing QA Agent (`src/agent/qaAgent.ts`)**:
  - Configured `ToolLoopAgent` (`google('gemini-2.5-flash')`), `stopWhen: isStepCount(20)`, and `toolApproval: { applyPatch: 'user-approval' }`.
  - Defined tools: `browser_snapshot`, `devtools_audit`, `inspect_component_file`, `audit_wcag_buttons`, and `applyPatch` (with `resolveWorkspacePath`).
  - Implemented the CLI approval continuation loop via `readline/promises` sending `ToolApprovalResponse` back to the agent.
- **Task 4.3 — Modern `@google/genai` Streamable HTTP Runner (`src/agent/geminiMcpRunner.ts`)**:
  - Connected to `http://127.0.0.1:3030/mcp` via `StreamableHTTPClientTransport`, passed `tools: [mcpToTool(mcpClient)]` to `ai.models.generateContent`, and closed `mcpClient` in `finally`.
  - Verified `npm run typecheck` and `npm run build` (both exit `0`).
  - Commit 5: `feat(ex2.2): implement bounded ToolLoopAgent with isStepCount(20), toolApproval gate and @google/genai MCP runner`.

### Phase 5 — Final Verification & Documentation
- **Task 5.1 — TypeScript Build Verification**:
  - `npm run typecheck` and `npm run build`: exit `0`, emitting `dist/`.
- **Task 5.2 — Stdio Transport & Error Frame Smoke Test**:
  - Connected `StdioClientTransport` (`stderr: 'pipe'`) to `src/mcp/stdio.ts`: verified `listTools()` returned all 3 tools, `check_env_leaks` on `src/mcp/server.ts` returned `passed: true`, missing file and `../outside.txt` returned `isError: true`, and `stderr` received `[INFO]`.
- **Task 5.3 — Streamable HTTP Security & Client Smoke Test**:
  - Started `src/mcp/http.ts` on `127.0.0.1:3030` (with cleanup `trap`):
    - `POST /mcp` with `Origin: https://evil.example.com` -> `HTTP/1.1 403 Forbidden` (`{"error":"Forbidden: Invalid Origin header"}`).
    - `GET /invalid` -> `HTTP/1.1 404 Not Found`.
    - `StreamableHTTPClientTransport` connected to `http://127.0.0.1:3030/mcp`: verified 3 tools, `check_env_leaks` on `src/mcp/logger.ts` (`passed: true`), and `audit_wcag_buttons` on a missing file (`isError: true`).
- **Task 5.4 — Git Hygiene Check**:
  - `git log --oneline`: 5 commits (`78b4c20`, `87006d0`, `b871fee`, `bfe143f`, `b06e942`).
  - `git status`: clean working tree before generating docs; `git ls-files .env`: empty; `package.json`: 0 references to `@modelcontextprotocol/sdk`.
- **Task 5.5 — Project Documentation**:
  - Generated `PROJECT_STRUCTURE.md`, `project-rules.md`, `AI_FAILURE_AUDIT.md`, and `TASK_DECOMPOSITION.md` at the repository root.

---

## 3. Requirements Traceability Matrix

| Requirement (Exercise 2.1 & 2.2) | Task ID | File & Symbol | Commit |
| :--- | :--- | :--- | :--- |
| MCP v2 split SDK + `zod/v4` (no legacy `@modelcontextprotocol/sdk`) | Task 0.2, 1.2 | `package.json`, `src/mcp/server.ts` (`import { z } from 'zod/v4'`) | `78b4c20`, `87006d0` |
| `server.registerTool(name, { description, inputSchema, outputSchema }, handler)` | Task 1.2 | `src/mcp/server.ts` (`createWebDevAuditMcpServer`) | `87006d0` |
| Stdio Discipline (`stdout` JSON-RPC only, logs via `stderr`) | Task 1.1, 2.1 | `src/mcp/logger.ts` (`logStderr`), `src/mcp/stdio.ts` | `87006d0`, `b871fee` |
| Error Frame Protocol (`isError: true`) | Task 1.2 | `src/mcp/server.ts` (`createErrorFrame`, `check_env_leaks`, `audit_wcag_buttons`) | `87006d0` |
| Streamable HTTP Security (`127.0.0.1` bind, Origin check -> HTTP `403`, Host check) | Task 2.2 | `src/mcp/http.ts` (`HOST`, `isOriginAllowed`, `localhostHostValidation`) | `b871fee` |
| Playwright MCP (`@playwright/mcp` + `browser_snapshot`) | Task 3.1, 3.2, 4.2 | `.mcp.json`, `src/agent/mcpConnections.ts`, `src/agent/qaAgent.ts` | `bfe143f`, `b06e942` |
| Chrome DevTools MCP (`chrome-devtools-mcp`) | Task 3.1, 3.2, 4.2 | `.mcp.json`, `src/agent/mcpConnections.ts`, `src/agent/qaAgent.ts` (`devtools_audit`) | `bfe143f`, `b06e942` |
| `ToolLoopAgent` + `stopWhen: isStepCount(20)` | Task 4.2 | `src/agent/qaAgent.ts` (`qaAgent`) | `b06e942` |
| Human-in-the-Loop `toolApproval` + Autonomous Self-Healing | Task 4.2 | `src/agent/qaAgent.ts` (`toolApproval: { applyPatch: 'user-approval' }`, `applyPatch`) | `b06e942` |
| Modern `@google/genai` + Streamable HTTP MCP (`mcpToTool`) | Task 4.3 | `src/agent/geminiMcpRunner.ts` (`GoogleGenAI`, `mcpToTool`, `StreamableHTTPClientTransport`) | `b06e942` |
