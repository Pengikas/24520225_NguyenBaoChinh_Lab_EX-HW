# Project Structure — Lab 06 Exercise 2 (`24520225_NguyenBaoChinh_Lab06_EX2`)

## 1. Project Overview

Standalone repository for **Lab 06 — Exercise 2** (covering both **Exercise 2.1** and **Exercise 2.2**), implementing:
1. **Custom Web-Dev Audit MCP Server** built on the **MCP v2 Split SDK** (`@modelcontextprotocol/server`, `@modelcontextprotocol/node`, `@modelcontextprotocol/client`) with **Zod v4** (`zod/v4`), strict **Standard I/O (`stderr`-only) discipline**, **Error Frame Protocol** (`isError: true`), and a hardened **Streamable HTTP Transport** (`127.0.0.1` loopback binding, `Origin` header validation returning HTTP `403`, and `Host` header DNS-rebinding protection).
2. **Autonomous Browser-Based QA & Self-Healing Agent** built with Vercel **AI SDK v7** (`ToolLoopAgent`, `stopWhen: isStepCount(20)`, Human-in-the-Loop `toolApproval`), connecting simultaneously to **`@playwright/mcp`**, **`chrome-devtools-mcp`**, and the **Custom Audit MCP Server**, alongside a modern **`@google/genai` runner** (`mcpToTool`) communicating over Streamable HTTP MCP.

---

## 2. Tech Stack & Installed Versions

### Runtime Dependencies (`package.json`)
| Component | Declared / Installed Version | Notes |
| :--- | :--- | :--- |
| Runtime / Module System | Node.js `v24.18.0`, `"type": "module"` | ESM (`NodeNext`) |
| MCP v2 Server | `@modelcontextprotocol/server` (`^2.6.0` / `2.6.0`) | `McpServer`, `StdioServerTransport` (`./stdio`); zero legacy v1 `@modelcontextprotocol/sdk` |
| MCP v2 Node Adapter | `@modelcontextprotocol/node` (`^2.1.3` / `2.1.3`) | `NodeStreamableHTTPServerTransport`, `localhostHostValidation` |
| MCP v2 Client | `@modelcontextprotocol/client` (`^2.6.0` / `2.6.0`) | `Client`, `StreamableHTTPClientTransport`, `StdioClientTransport` (`./stdio`) |
| Schema Validation | `zod` (`^4.6.7` / `4.6.7`) | Imported via `zod/v4` for tool `inputSchema` & `outputSchema` |
| Agent Framework | `ai` (`^7.1.14` / `7.1.14`) | `ToolLoopAgent`, `isStepCount(20)`, `toolApproval`, `tool`, `ModelMessage`, `ToolApprovalResponse` |
| AI SDK Provider | `@ai-sdk/google` (`^4.0.145` / `4.0.145`) | `google('gemini-2.5-flash')` |
| Google GenAI SDK | `@google/genai` (`^3.11.1` / `3.11.1`) | `GoogleGenAI`, `mcpToTool` |
| Environment Loader | `dotenv` (`^18.0.10` / `18.0.10`) | Loads `.env` via `import 'dotenv/config'` |

### Dev Dependencies (`package.json`)
| Component | Declared / Installed Version | Notes |
| :--- | :--- | :--- |
| TypeScript Compiler | `typescript` (`^7.1.2` / `7.1.2`) | `strict: true`, `noUncheckedIndexedAccess: true`, `"types": ["node"]` |
| TypeScript Runner | `tsx` (`^4.23.16` / `4.23.16`) | Direct `.ts` execution for MCP servers and agent runners |
| Node Type Definitions | `@types/node` (`^26.6.12` / `26.6.12`) | Type definitions for `node:fs/promises`, `node:http`, `node:path`, `node:readline/promises` |
| Playwright MCP | `@playwright/mcp` (`^0.0.88` / `0.0.88`) | Provides `browser_navigate`, `browser_snapshot` (accessibility tree) |
| Chrome DevTools MCP | `chrome-devtools-mcp` (`^1.17.0` / `1.17.0`) | Provides `navigate_page`, `list_console_messages`, `list_network_requests` |

---

## 3. Actual Directory Tree

```text
24520225_NguyenBaoChinh_Lab06_EX2/
├── .gitignore                         # Ignores node_modules/, dist/, .env, .env.local, .DS_Store
├── .env.example                       # Environment template (Gemini API keys, MCP HTTP port/origins, target URL)
├── .env                               # Local environment variables (excluded by .gitignore)
├── .mcp.json                          # Declares 3 MCP servers: web-dev-audit, playwright, chrome-devtools
├── package.json                       # ESM config, npm scripts, and MCP v2 / AI SDK dependencies
├── package-lock.json                  # Locked npm dependency tree
├── tsconfig.json                      # TypeScript strict config (ES2022, NodeNext, types: ["node"])
├── PROJECT_STRUCTURE.md               # Architecture and repository structure documentation
├── project-rules.md                   # Mandatory technical and security standards
├── AI_FAILURE_AUDIT.md                # Audit of common AI failure modes and residual risks
├── TASK_DECOMPOSITION.md              # Phase-by-phase WBS and requirements traceability matrix
├── dist/                              # Compiled JS output from `npm run build` (excluded by .gitignore)
└── src/
    ├── mcp/
    │   ├── logger.ts                  # logStderr(): writes 100% of logs via process.stderr.write
    │   ├── server.ts                  # createWebDevAuditMcpServer() + 3 tools + resolveWorkspacePath() + Error Frames
    │   ├── stdio.ts                   # StdioServerTransport entrypoint (stdout reserved for JSON-RPC frames)
    │   └── http.ts                    # NodeStreamableHTTPServerTransport (127.0.0.1 bind, Origin 403, Host check)
    └── agent/
        ├── mcpConnections.ts          # connectQaMcpServers() connecting @playwright/mcp, chrome-devtools-mcp & audit MCP
        ├── qaAgent.ts                 # ToolLoopAgent + isStepCount(20) + toolApproval CLI loop + applyPatch
        └── geminiMcpRunner.ts         # GoogleGenAI + mcpToTool connecting to Streamable HTTP MCP server
```

---

## 4. Detailed File & Symbol Breakdown

### Root Configuration
- `.gitignore`: Excludes `node_modules/`, `dist/`, `.env`, `.env.local`, and `.DS_Store` from Git tracking.
- `.env.example`: Defines template variables `GEMINI_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, `MCP_HTTP_PORT=3030`, `MCP_ALLOWED_ORIGINS=http://127.0.0.1:5173,http://localhost:5173`, and `TARGET_APP_URL=http://127.0.0.1:5173`.
- `.mcp.json`: Declares `mcpServers` entries for IDE/agent clients:
  - `web-dev-audit`: `npx tsx src/mcp/stdio.ts`
  - `playwright`: `npx -y @playwright/mcp@latest --headless`
  - `chrome-devtools`: `npx -y chrome-devtools-mcp@latest --headless`
- `package.json`: Enables `"type": "module"` and defines scripts `build`, `typecheck`, `mcp:stdio`, `mcp:http`, `agent:qa`, and `agent:gemini`.
- `tsconfig.json`: Enables `strict: true`, `noUncheckedIndexedAccess: true`, `module: "NodeNext"`, `moduleResolution: "NodeNext"`, `types: ["node"]`, `rootDir: "src"`, and `outDir: "dist"`.

### Custom MCP Server & Transports (`src/mcp/`)
- `src/mcp/logger.ts`:
  - Exports `logStderr(level: 'INFO' | 'WARN' | 'ERROR', message: string, meta?: unknown): void`, writing ISO-timestamped log lines exclusively to `process.stderr.write(...)` so `stdout` stays uncorrupted.
- `src/mcp/server.ts`:
  - `SECRET_PATTERNS`: Regex definitions detecting `Hardcoded API Key`, `Google/Firebase Key` (`AIza...`), and `Private Key Block`.
  - `resolveWorkspacePath(filePath: string): string | null`: Resolves `filePath` against `process.cwd()` and verifies containment using `path.relative(root, resolved)` (rejecting `..` prefixes and absolute relative results) to prevent path traversal and sibling-prefix collisions.
  - `createErrorFrame(text: string)`: Returns `{ isError: true as const, content: [{ type: 'text' as const, text }] }`.
  - Exports `createWebDevAuditMcpServer(): McpServer`: Instantiates `McpServer` (`name: 'web-dev-audit-mcp-server'`, `version: '2.0.0'`) and registers 3 tools via `server.registerTool(name, { description, inputSchema, outputSchema }, handler)` using `zod/v4`:
    1. `inspect_component_file`: Reads a workspace source file and returns `{ filePath, lineCount, source }`, or `createErrorFrame(...)` on workspace escape or read errors.
    2. `check_env_leaks`: Scans a file against `SECRET_PATTERNS` and returns `{ filePath, passed, findings }` (setting `isError: true` when `!report.passed`).
    3. `audit_wcag_buttons`: Scans a TSX/JSX file for `<div ... onClick=...>` anti-patterns and icon-only `<button>` elements missing `aria-label`, returning `{ filePath, passed, violations }` (setting `isError: true` when `!report.passed`).
- `src/mcp/stdio.ts`:
  - Connects `createWebDevAuditMcpServer()` to `StdioServerTransport` (imported from `@modelcontextprotocol/server/stdio`), logs startup via `logStderr('INFO', ...)`, and handles fatal errors via `logStderr('ERROR', ...)` + `process.exit(1)`.
- `src/mcp/http.ts`:
  - Configures `HOST = '127.0.0.1'`, `PORT = Number(process.env.MCP_HTTP_PORT ?? 3030)`, and `ALLOWED_ORIGINS` parsed from `process.env.MCP_ALLOWED_ORIGINS`.
  - Instantiates `validateHost = localhostHostValidation()` from `@modelcontextprotocol/node`.
  - `isOriginAllowed(originHeader)`: Permits non-browser local clients without an `Origin` header; requires an exact match in `ALLOWED_ORIGINS` whenever `Origin` is present.
  - Inside `http.createServer`:
    1. Rejects disallowed `Origin` headers with HTTP `403` JSON `{"error":"Forbidden: Invalid Origin header"}`.
    2. Enforces `validateHost(req, res)` against DNS rebinding.
    3. Restricts requests to `pathname === '/mcp'` (returning HTTP `404` JSON otherwise).
    4. Creates a stateless `NodeStreamableHTTPServerTransport({ sessionIdGenerator: undefined })`, connects `server`, attaches `res.on('close', () => { void transport.close(); void server.close(); })` before calling `await transport.handleRequest(req, res)`.
  - Calls `httpServer.listen(PORT, HOST, ...)`, binding strictly to loopback `127.0.0.1`.

### Agentic QA & Gemini MCP Clients (`src/agent/`)
- `src/agent/mcpConnections.ts`:
  - Exports `QaMcpClients` (`playwrightClient`, `devtoolsClient`, `auditClient`, `closeAll`).
  - Exports `connectQaMcpServers(customHttpUrl?: string): Promise<QaMcpClients>`, connecting 3 `Client` instances (`@modelcontextprotocol/client`):
    - `playwrightClient` over `StdioClientTransport` (`npx -y @playwright/mcp@latest --headless`)
    - `devtoolsClient` over `StdioClientTransport` (`npx -y chrome-devtools-mcp@latest --headless`)
    - `auditClient` over `StreamableHTTPClientTransport(new URL(customHttpUrl))` when a URL is supplied, or `StdioClientTransport` (`npx tsx src/mcp/stdio.ts`) by default.
- `src/agent/qaAgent.ts`:
  - Defines `TARGET_APP_URL` (default `http://127.0.0.1:5173`) and `resolveWorkspacePath(filePath)` to guard disk writes.
  - Instantiates `ToolLoopAgent` (`model: google('gemini-2.5-flash')`):
    - `stopWhen: isStepCount(20)` (Loop Containment capping each run at 20 steps).
    - `toolApproval: { applyPatch: 'user-approval' }` (Human-in-the-Loop safeguard).
    - `tools`: `browser_snapshot` (`browser_navigate` + `browser_snapshot`), `devtools_audit` (`navigate_page` + `list_console_messages` + `list_network_requests`), `inspect_component_file`, `audit_wcag_buttons`, and `applyPatch` (writes to disk only after approval).
  - Runs a `ModelMessage[]` continuation loop handling manual `tool-approval-request` parts (`!part.isAutomatic`): prints tool/file/reason details, prompts via `readline/promises` (`(y/N)`), appends `ToolApprovalResponse` (`role: 'tool'`) alongside `result.responseMessages`, and invokes the next `qaAgent.generate({ messages })` turn.
- `src/agent/geminiMcpRunner.ts`:
  - Reads `GEMINI_API_KEY` from `.env`, connects `Client` over `StreamableHTTPClientTransport(new URL(MCP_HTTP_URL))` to `http://127.0.0.1:${MCP_HTTP_PORT}/mcp`.
  - Invokes `ai.models.generateContent({ model: 'gemini-2.5-flash', ..., config: { tools: [mcpToTool(mcpClient)] } })` and closes `mcpClient` in `finally`.

---

## 5. Protocol Architecture & Agentic QA Pipeline

| Component / Endpoint | Protocol / Transport | Security & Containment Controls | Output |
| :--- | :--- | :--- | :--- |
| **Custom Audit MCP (`stdio.ts`)** | `StdioServerTransport` (stdin/stdout) | `logStderr()` writes only to `stderr`; `resolveWorkspacePath()` | Clean JSON-RPC frames on `stdout`, `isError: true` on failures |
| **Custom Audit MCP (`http.ts`)** | `POST /mcp` (`NodeStreamableHTTPServerTransport`) | `127.0.0.1` bind, `Origin` check (`403`), `localhostHostValidation()`, `404` off `/mcp` | Stateless Streamable HTTP response + cleanup on `res.on('close')` |
| **Playwright MCP** | `StdioClientTransport` (`@playwright/mcp`) | `--headless`, managed shutdown via `closeAll()` | Accessibility tree from `browser_navigate` + `browser_snapshot` |
| **Chrome DevTools MCP** | `StdioClientTransport` (`chrome-devtools-mcp`) | `--headless`, managed shutdown via `closeAll()` | Console logs & network requests via `navigate_page` / `list_*` |
| **QA Agent (`qaAgent.ts`)** | `ToolLoopAgent` (`ai@7` + `@ai-sdk/google`) | `stopWhen: isStepCount(20)`, `toolApproval: { applyPatch: 'user-approval' }` | QA report + targeted patch queued for CLI approval before `fs.writeFile` |
| **Gemini MCP Runner (`geminiMcpRunner.ts`)** | `@google/genai` + `StreamableHTTPClientTransport` | Connects to `127.0.0.1:3030/mcp`, closes client in `finally` | Gemini calls `mcpToTool(mcpClient)` to run `check_env_leaks` |

---

## 6. Environment Variables & Commands

### Environment Variables (`.env`)
- `GEMINI_API_KEY`: API key for `geminiMcpRunner.ts` (`@google/genai`)
- `GOOGLE_GENERATIVE_AI_API_KEY`: API key for `qaAgent.ts` (`@ai-sdk/google`)
- `MCP_HTTP_PORT`: Local port for the Streamable HTTP MCP server (default `3030`)
- `MCP_ALLOWED_ORIGINS`: Comma-separated allowed origins (default `http://127.0.0.1:5173,http://localhost:5173`)
- `TARGET_APP_URL`: Target web application URL for `qaAgent.ts` (default `http://127.0.0.1:5173`)

### Build, Run & Verification Commands
```bash
# TypeScript strict check and build output to dist/
npm run typecheck
npm run build

# Run Custom MCP Server (stdio or Streamable HTTP on 127.0.0.1:3030)
npm run mcp:stdio
npm run mcp:http

# Verify Origin security (expects HTTP 403 Forbidden)
curl -i -X POST http://127.0.0.1:3030/mcp \
  -H "Origin: https://evil.example.com" \
  -H "Content-Type: application/json" \
  -d '{}'

# Run Agents (requires valid API keys in .env)
npm run agent:qa
npm run agent:gemini
```
