# AGENTS.md — Custom Web-Dev MCP Server & QA Agent Governance

## 1. Mission & Scope
This repository implements a production-grade **Model Context Protocol (MCP 2026-07-28)** server and bounded **QA Agent (`ToolLoopAgent`)** tailored for web developers. It automates secret hygiene scanning, WCAG 2.2 AA accessibility auditing via Playwright, and human-approved patch generation.

## 2. Registered Typed MCP Tools

| Tool Name | Access Mode | Approval Policy | Description |
| :--- | :---: | :---: | :--- |
| `scan_env_secrets` | **READ-ONLY** | Auto-allowed | AST (TypeScript Compiler API) + regex scanner inspecting project source files and `.env` configurations for exposed API keys, unmasked tokens, or uncommitted `.env` files. Never leaks raw secret values (all values masked). |
| `audit_wcag_route` | **READ-ONLY** | Auto-allowed | Playwright headless Chromium + Accessibility Tree (`ariaSnapshot`) + WCAG 2.2 AA rule auditor targeting live frontend routes (e.g., `http://127.0.0.1:4100/demo/flawed` or `http://localhost:5173`). |
| `propose_a11y_patch` | **`[MUTATING]`** | **`'user-approval'`** | Analyzes detected WCAG 2.2 AA flaws and generates a standard Unified Diff patch. Strictly gated behind explicit developer approval before any file on disk is modified. |

## 3. Agent Safety & Governance Contracts
1. **Bounded Autonomous Execution**:
   - Every agent run is governed by `ToolLoopAgent` configured with `stopWhen: isStepCount(15)`.
   - Execution halts deterministically at or before step 15 to prevent runaway loops or unbounded resource usage.
2. **Human-in-the-Loop (HITL) Approval**:
   - Enforced via `toolApproval: { propose_a11y_patch: 'user-approval' }`.
   - Without explicit human confirmation of the generated Unified Diff, `propose_a11y_patch` returns `status: "PENDING_USER_APPROVAL"` with `applied: false` and performs **zero filesystem mutations**.
3. **Transport Security Compliance**:
   - **`stdio` transport (`npm run mcp:stdio`)**: All diagnostic logs output exclusively to `stderr` (`process.stderr.write`). `stdout` is strictly reserved for JSON-RPC frames.
   - **Streamable HTTP transport (`npm run mcp:http`)**: Binds exclusively to `127.0.0.1` and validates HTTP `Origin` headers against loopback origins (`http://127.0.0.1:*` / `http://localhost:*`). Any non-loopback `Origin` is rejected with **HTTP `403 Forbidden`** to prevent DNS rebinding and cross-site MCP invocation.

## 4. Verification Commands
- TypeScript strict check: `npm run typecheck`
- Automated governance & security verifier: `npm run verify`
- Run Streamable HTTP MCP + QA Web Console: `npm run mcp:http` (open `http://127.0.0.1:4100`)
- Run MCP over `stdio`: `npm run mcp:stdio`
- Run interactive CLI QA Agent: `npm run agent:cli`
