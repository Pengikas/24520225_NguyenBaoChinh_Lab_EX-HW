# Homework 5 Code Contract — Evidence Report (Strictly 1-to-1 Unique)

| # | Contract Requirement | Dedicated Unique Evidence File | Status |
| :---: | :--- | :--- | :---: |
| 1 | Tool 1: `scan_env_secrets` (`readOnlyHint: true`, autonomous AST/regex/env scan) | `./hw5_01_tool1_scan_env_secrets_readonly.png` | PASS |
| 2 | Tool 2: `audit_wcag_route` (`registerWcagTool`, `parseA11ySnapshot`, `readOnlyHint: true`, `structuredContent`) | `./hw5_02_tool2_audit_wcag_structured_content.png` | PASS |
| 3 | Tool 3: `propose_a11y_patch` (`readOnlyHint: false`, `BLOCKED` autonomous writes, `toolApproval: 'user-approval'`) | `./hw5_03_tool3_propose_a11y_patch_blocked.png` | PASS |
| 4 | 3-Tool Safety & Permission Contract (`mcpServerVersion: "2.0.0"`, `readOnlyHint: true / true / false`) | `./hw5_04_mcp_tools_list_permissions_contract.png` | PASS |

---

## 1. Tool 1: `scan_env_secrets` (`readOnlyHint: true`)
![HW5 Evidence 1](./hw5_01_tool1_scan_env_secrets_readonly.png)

## 2. Tool 2: `audit_wcag_route` (`structuredContent` + Playwright Accessibility Tree)
![HW5 Evidence 2](./hw5_02_tool2_audit_wcag_structured_content.png)

## 3. Tool 3: `propose_a11y_patch` (`readOnlyHint: false`, BLOCKED for Human Approval)
![HW5 Evidence 3](./hw5_03_tool3_propose_a11y_patch_blocked.png)

## 4. 3-Tool Safety & Permission Contract (`readOnlyHint` Matrix)
![HW5 Evidence 4](./hw5_04_mcp_tools_list_permissions_contract.png)
