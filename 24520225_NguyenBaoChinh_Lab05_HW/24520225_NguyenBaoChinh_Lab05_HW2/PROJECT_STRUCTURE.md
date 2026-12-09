# Project Structure & Architecture — Homework 2: Agentic WebMCP Evidence & Chat Copilot

This document describes the architecture, directory tree, module responsibilities, and data flow of the Dual-Interface Web Application (`#JusticeForHimassTanVuu`) built to the **W3C WebMCP 2026** specification (UIT // S3T Lab 5 — Part 2, Slide 31).

---

## 1. Tech Stack & Declared Versions (`package.json`)

| Layer | Package / Tool | Declared Version | Architectural Role |
| :--- | :--- | :--- | :--- |
| UI Framework | `react`, `react-dom` | `^19.3.1` | Dual-Interface UI (Dashboard + Chat Copilot + Modal) |
| Build Tool & Dev Server | `vite`, `@vitejs/plugin-react` | `^8.4.0` / `^6.3.0` | ESM bundling, HMR at `http://localhost:5173/`, serving `/public` |
| Schema Validation | `zod` | `^4.6.7` | Input validation and sanitization for the 3 WebMCP tools |
| Test Runner | Node.js Built-in Test Runner | `node --test tests/*.test.js` | Security unit tests for Zod schemas and Prompt-Injection Defense (ESM) |
| Linter | `oxlint` | `^1.94.0` | `npm run lint` static analysis |
| Module System | ESM (`"type": "module"`) | — | Enables native ES Module imports/exports across `src/` and `tests/` |

---

## 2. Directory Tree

```text
24520225_NguyenBaoChinh_Lab05_HW2/
├── .gitignore                          # Excludes node_modules/, dist/, .env, .DS_Store, *.log
├── index.html                          # Entry HTML mounting #root and loading /src/main.jsx
├── package.json                        # ESM config, dependencies (react, zod), and scripts
├── package-lock.json                   # npm dependency lockfile
├── vite.config.js                      # Vite + @vitejs/plugin-react configuration
├── README.md                           # Quickstart guide and Slide 31 Code Contract table
├── PROJECT_STRUCTURE.md                # Project architecture and structure reference (this file)
├── project-rules.md                    # Engineering rules and AI Agent governance
├── AI_FAILURE_AUDIT.md                 # AI failure audit and WebMCP security risk report
├── TASK_DECOMPOSITION.md               # Work Breakdown Structure (WBS) across 6 commits & Slide 31
├── public/                             # Static assets served directly at the root URL
│   ├── llms.txt                        # Machine-readable declaration of 3 WebMCP tools & policies
│   └── robots.txt                      # Crawler rules for *, GPTBot, ClaudeBot, Google-Extended
├── src/
│   ├── main.jsx                        # ReactDOM.createRoot entrypoint wrapped in StrictMode
│   ├── App.jsx                         # Root component wiring Dashboard, Copilot & ConsentModal
│   ├── index.css                       # Dark-theme stylesheet, responsive grid & focus-visible styles
│   ├── data/
│   │   └── evidenceData.js             # Sample 60fps Telemetry & Ban Timeline records (Sept 23, 2026)
│   ├── security/
│   │   └── injectionDefense.js         # Prompt-injection regex detection, sanitization & boundary wrapping
│   ├── webmcp/
│   │   └── schemas.js                  # Zod schemas + WEBMCP_JSON_SCHEMAS for W3C WebMCP
│   ├── hooks/
│   │   └── useWebMCPTools.js           # Registers/unregisters 3 tools, fallback guard, HITL gate, auditLog
│   └── components/
│       ├── EvidenceDashboard.jsx       # Left column: Telemetry cards, Manual Appeal Form, Audit Log
│       ├── ChatCopilot.jsx             # Right column: WebMCP Runner & quick test buttons
│       └── ConsentModal.jsx            # Human-in-the-Loop modal to approve/deny mutations
└── tests/
    └── webmcp.security.test.js         # Unit tests for draftAppealSchema & injectionDefense
```

---

## 3. Module & Export Breakdown

| File | Key Exports / Symbols | Responsibility |
| :--- | :--- | :--- |
| [public/llms.txt](./public/llms.txt) | Machine-readable Markdown spec | Documents the 3 WebMCP tools (`readOnlyHint`), zero silent mutations policy, and prompt-injection defense for AI Agents. |
| [public/robots.txt](./public/robots.txt) | Directives for `*`, `GPTBot`, `ClaudeBot`, `Google-Extended` | Allows reading `/llms.txt`; disallows `/api/`, `/api/internal/`, `/admin/`, `/private/`. |
| [src/data/evidenceData.js](./src/data/evidenceData.js) | `EVIDENCE_TELEMETRY` (4 records), `BAN_TIMELINE_RECORDS` (2 records) | Immutable dataset for `Himass` and `TanVuu` (`fps`, `fpsStabilityPct`, `verticalRecoilDeg`, `syncOffsetMs`, `deltaMs`). |
| [src/security/injectionDefense.js](./src/security/injectionDefense.js) | `detectPromptInjection`, `sanitizeUntrustedText`, `wrapUntrustedBoundary` | Scans against 5 `INJECTION_PATTERNS`, strips HTML/XML tags & control chars, and wraps quarantined text in `<<<UNTRUSTED_USER_STREAM>>>`. |
| [src/webmcp/schemas.js](./src/webmcp/schemas.js) | `queryEvidenceSchema`, `compareTimelineSchema`, `draftAppealSchema`, `WEBMCP_JSON_SCHEMAS` | Defines Zod input contracts (`.refine()` injection check + `.transform()` sanitization) and JSON Schemas for `navigator.modelContext.registerTool()`. |
| [src/hooks/useWebMCPTools.js](./src/hooks/useWebMCPTools.js) | `useWebMCPTools` | Manages `webMcpSupported`, `registeredTools`, `appeals`, `auditLog`; provides `executeQueryEvidence`, `executeCompareTimeline`, `executeDraftAppeal`; registers tools when `'modelContext' in navigator` and calls `unregisterTool()` on unmount. |
| [src/App.jsx](./src/App.jsx) | `App` (default export) | Coordinates the `requestInAppConsent` Promise via `consentResolverRef`, renders WebMCP status header, tool chips, `EvidenceDashboard`, `ChatCopilot`, and `ConsentModal`. |
| [src/components/EvidenceDashboard.jsx](./src/components/EvidenceDashboard.jsx) | `EvidenceDashboard` | Displays 4 telemetry cards, `Manual Appeal` form (sharing `onDraftAppeal` and the Consent Gate), `Committed Appeals` list, and `WebMCP Security & Execution Audit Log`. |
| [src/components/ChatCopilot.jsx](./src/components/ChatCopilot.jsx) | `ChatCopilot` | Chat copilot UI with 4 quick-test buttons; checks `detectPromptInjection` before dispatching to the 3 WebMCP tools. |
| [src/components/ConsentModal.jsx](./src/components/ConsentModal.jsx) | `ConsentModal` | `role="dialog"` modal displaying the sanitized JSON payload with **Deny Mutation** (`false`) and **Approve & Commit Appeal** (`true`) buttons. |
| [tests/webmcp.security.test.js](./tests/webmcp.security.test.js) | `WebMCP Security & Zod Input Validation` suite | 2 test cases verifying HTML sanitization on valid payloads and prompt-injection rejection in `draftAppealSchema`. |

---

## 4. Dual-Interface Architecture & Data Flow

Both the **Human UI** and **Browser AI Agents (`navigator.modelContext`)** share the single `useWebMCPTools` execution layer, guaranteeing every action passes through the same Zod schemas, prompt-injection defense, and human consent gate.

```mermaid
flowchart TD
    H["Human User (EvidenceDashboard / ChatCopilot)"] -->|"Calls executor directly"| HOOK["useWebMCPTools Hook"]
    A["Browser AI Agent (navigator.modelContext)"] -->|"registerTool / execute"| HOOK

    H -->|"Untrusted chat stream"| DEF["injectionDefense.js (detectPromptInjection)"]
    DEF -->|"Suspicious payload"| BLK["Quarantine + Zero Mutations"]
    DEF -->|"Clean"| HOOK

    HOOK -->|"readOnlyHint: true"| RO["queryEvidenceTelemetry / compareBanTimeline"]
    RO --> DATA["evidenceData.js"]
    RO --> LOG["auditLog (READ_ONLY / OK)"]

    HOOK -->|"readOnlyHint: false"| ZOD["draftAppealSchema.safeParse()"]
    ZOD -->|"Schema or injection error"| REJ["auditLog (WRITE_BLOCKED / REJECTED)"]
    ZOD -->|"Valid and sanitized"| HITL["client.requestUserInteraction() -> ConsentModal"]
    HITL -->|"Deny (false)"| DEN["auditLog (WRITE_DENIED / CANCELLED_BY_HUMAN)"]
    HITL -->|"Approve (true)"| COM["Commit appeals[] + auditLog (WRITE_COMMITTED)"]
```

---

## 5. Scripts & Endpoints

- `npm run dev` — Starts Vite dev server at `http://localhost:5173/` (also serving `/llms.txt` and `/robots.txt`).
- `npm test` — Runs `node --test tests/*.test.js` to verify Zod validation and Injection Defense.
- `npm run build` — Builds production bundle into `dist/` (including `dist/index.html`, `dist/llms.txt`, `dist/robots.txt`).
- `npm run preview` — Previews the production build from `dist/`.
