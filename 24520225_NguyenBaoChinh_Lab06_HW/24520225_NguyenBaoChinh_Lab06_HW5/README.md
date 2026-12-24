# Homework 5 Code Contract: 3-Tool MCP Dev Agent & Playwright QA

Extends **Homework 2** to satisfy the **Homework 5 Code Contract (Part 2, Slide 31)** with MCP v2 `server.registerTool(...)`, machine-readable `readOnlyHint` safety annotations, `parseA11ySnapshot`, and `structuredContent` (`24520225_NguyenBaoChinh_Lab06_HW5`).

## Architecture Overview

```mermaid
flowchart LR
  Host["MCP Host / QA Console (:4100)"] --> Server["mcp-dev-agent-v2 (server.registerTool)"]
  Server --> T1["scan_env_secrets (readOnlyHint: true, auto)"]
  Server --> T2["audit_wcag_route (readOnlyHint: true, structuredContent)"]
  Server --> T3["propose_a11y_patch (readOnlyHint: false, BLOCKED -> user-approval)"]
  T2 --> PW["Playwright Chromium + parseA11ySnapshot"]
```

## Key Contract Additions (Over HW2)
- **`src/tools/auditWcag.ts`**: Implements `parseA11ySnapshot()` and `registerWcagTool(server)` using `server.registerTool('audit_wcag_route', ...)` with `annotations: { readOnlyHint: true }` and `structuredContent: { violationCount, violations, ariaTreeSnapshot }`.
- **`src/mcp/createServer.ts`**: Migrates all 3 tools to `server.registerTool(...)` and exports `THREE_TOOL_PERMISSION_CONTRACT` (`readOnlyHint`: `true`, `true`, `false`).
- **`src/mcp/httpServer.ts` & `public/index.html`**: Exposes live 3-Tool Safety & Permission Contract inspector (`mcpServerVersion: "2.0.0"`) and unclipped `structuredContent` output.

## Quick Start & Verification
```bash
cp .env.example .env
npm install
npx playwright install chromium
npm run typecheck
npm run verify
npm run mcp:http     # http://127.0.0.1:4100
```

## Evidence Summary (Strictly 1-to-1)
See `evidence/HW5_EVIDENCE_REPORT.md` and `evidence/hw5_00_cli_contract_verification_log.txt`:
- `hw5_01_tool1_scan_env_secrets_readonly.png` — Tool 1 `scan_env_secrets` (`readOnlyHint: true`, autonomous)
- `hw5_02_tool2_audit_wcag_structured_content.png` — Tool 2 `audit_wcag_route` (`structuredContent` + ARIA tree)
- `hw5_03_tool3_propose_a11y_patch_blocked.png` — Tool 3 `propose_a11y_patch` (`readOnlyHint: false`, `BLOCKED` pending approval)
- `hw5_04_mcp_tools_list_permissions_contract.png` — Live 3-Tool Safety & Permission Contract JSON
