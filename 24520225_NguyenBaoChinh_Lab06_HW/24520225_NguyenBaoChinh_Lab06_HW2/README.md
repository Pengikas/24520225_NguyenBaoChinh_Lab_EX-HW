# Homework 2: Custom Web-Dev MCP Server & QA Agent (`MCP 2026-07-28`)

Production-grade **Model Context Protocol (`MCP 2026-07-28`)** server and bounded **QA Agent (`ToolLoopAgent`)** (`24520225_NguyenBaoChinh_Lab06_HW2`).

## Architecture Overview

```mermaid
flowchart LR
  Agent["ToolLoopAgent (stopWhen: isStepCount(15))"] --> T1["scan_env_secrets (Read-Only AST + Regex)"]
  Agent --> T2["audit_wcag_route (Playwright ARIA Tree)"]
  Agent --> Gate{"toolApproval: user-approval"}
  Gate -->|"Explicit Approve"| T3["propose_a11y_patch [MUTATING]"]
  Gate -->|"Reject"| NoOp["0 Disk Mutations"]
  Host["MCP Host / QA Console"] -->|"stdio (stderr-only logs)"| Stdio["src/mcp/stdio.ts"]
  Host -->|"Streamable HTTP (127.0.0.1 Origin Guard)"| HTTP["src/mcp/httpServer.ts (:4100)"]
```

## Registered Typed MCP Tools
1. **`scan_env_secrets`** (Read-only): TypeScript AST + regex + `.env` hygiene scanner (all secret values masked).
2. **`audit_wcag_route`** (Read-only): Playwright Chromium + Accessibility Tree (`ariaSnapshot`) WCAG 2.2 AA auditor.
3. **`propose_a11y_patch`** (`[MUTATING]`): Unified Diff generator strictly gated behind explicit human approval (`toolApproval: { propose_a11y_patch: 'user-approval' }`).

## Quick Start & Verification
```bash
cp .env.example .env
npm install
npx playwright install chromium
npm run typecheck
npm run verify
npm run mcp:http     # http://127.0.0.1:4100
npm run mcp:stdio    # stderr-only diagnostic logging
```

## Evidence Summary
See `evidence/EVIDENCE_REPORT.md` and `evidence/final_7_parts/` for 7 strictly unique 1-to-1 evidence PNGs covering all 3 MCP tools, `stopWhen: isStepCount(15)`, HITL approval gate, transport security (`stdio` stderr-only & HTTP `403` foreign Origin), `AGENTS.md`, and code contracts.
