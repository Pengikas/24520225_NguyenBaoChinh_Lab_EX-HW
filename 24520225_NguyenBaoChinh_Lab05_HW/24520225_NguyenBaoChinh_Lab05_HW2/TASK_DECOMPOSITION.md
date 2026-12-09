# Task Decomposition (WBS) — Homework 2: Agentic WebMCP Copilot

Work Breakdown Structure across implementation phases, mapped directly to the **6 Atomic Commits** in Git history and the **2-Column Code Contract (UIT // S3T Lab 5 — Part 2, Slide 31)**.

---

## 1. Phase Dependency Graph

```mermaid
flowchart LR
    P1["Phase 1: Scaffold Vite + React + Zod (3133dcd)"] --> P2["Phase 2: Discovery llms.txt & robots.txt (f575fa1)"]
    P2 --> P3["Phase 3: Data, Injection Defense & Schemas (c7df883)"]
    P3 --> P4["Phase 4: useWebMCPTools & Consent Gate (d685e92)"]
    P4 --> P5["Phase 5: Dual-Interface UI (46ab1df)"]
    P5 --> P6["Phase 6: Security Tests & Slide 31 README (9828099)"]
    P6 --> P7["Phase 7: Engineering & Audit Docs (English)"]
```

---

## 2. Phase-by-Phase Work Breakdown

### Phase 1 — Project Scaffold & Independent Git Repository (`3133dcd`)
- **Commit:** `init: scaffold Vite React app with Zod for Homework 2 WebMCP Copilot`
- **Tasks:**
  1. Create Vite + React project structure with `public/`, `src/data/`, `src/security/`, `src/webmcp/`, `src/hooks/`, `src/components/`, and `tests/`.
  2. Initialize independent Git repository on branch `main` and configure `.gitignore` (`node_modules/`, `dist/`, `.env`, `.DS_Store`, `*.log`).
  3. Install `zod` (`^4.6.7`) and add `"test": "node --test tests/*.test.js"` to [package.json](./package.json).
  4. Configure [index.html](./index.html), [vite.config.js](./vite.config.js), and [src/main.jsx](./src/main.jsx).
- **Output:** Clean ESM project scaffold ready for domain modules.

### Phase 2 — Agent Discovery & Policy Directives (`f575fa1`)
- **Commit:** `feat(discovery): deploy machine-readable /public/llms.txt and strict /public/robots.txt policy`
- **Tasks:**
  1. Author [public/llms.txt](./public/llms.txt) documenting the 3 imperative WebMCP tools, `readOnlyHint`, and Zero Silent Mutations policy.
  2. Author [public/robots.txt](./public/robots.txt) configuring directives for `*`, `GPTBot`, `ClaudeBot`, `Google-Extended` (allowing `/llms.txt`; disallowing `/api/`, `/api/internal/`, `/admin/`, `/private/`).
- **Output:** AI Agents and crawlers can inspect valid discovery rules at `/llms.txt` and `/robots.txt`.

### Phase 3 — Evidence Data, Prompt-Injection Defense & Zod Schemas (`c7df883`)
- **Commit:** `feat(security): add evidence telemetry dataset, prompt-injection defense, and Zod WebMCP schemas`
- **Tasks:**
  1. Create `EVIDENCE_TELEMETRY` (4 records) and `BAN_TIMELINE_RECORDS` (2 records comparing `2026-09-23` events) in [evidenceData.js](./src/data/evidenceData.js).
  2. Implement `detectPromptInjection()`, `sanitizeUntrustedText()`, and `wrapUntrustedBoundary()` in [injectionDefense.js](./src/security/injectionDefense.js).
  3. Define `queryEvidenceSchema`, `compareTimelineSchema`, `draftAppealSchema`, and `WEBMCP_JSON_SCHEMAS` in [schemas.js](./src/webmcp/schemas.js).
- **Output:** Data contracts and security defense decoupled from UI components.

### Phase 4 — Typed WebMCP Tools Hook, Lifecycle & Consent Gate (`d685e92`)
- **Commit:** `feat(webmcp): register 3 typed WebMCP tools with lifecycle cleanup, fallback guard, and requestUserInteraction consent gate`
- **Tasks:**
  1. Implement `useWebMCPTools` in [useWebMCPTools.js](./src/hooks/useWebMCPTools.js).
  2. Build 3 executors: `executeQueryEvidence`, `executeCompareTimeline`, `executeDraftAppeal`.
  3. Enforce `client.requestUserInteraction()` for `draftCommunityAppeal` before mutating `appeals` and `auditLog`.
  4. Guard `'modelContext' in navigator` inside `useEffect` to register tools or enter `FALLBACK_COPILOT` mode, with `unregisterTool()` cleanup on unmount.
- **Output:** Safe W3C WebMCP 2026 bridge working across both WebMCP-enabled and standard browsers.

### Phase 5 — Dual-Interface UI Components (`46ab1df`)
- **Commit:** `feat(ui): build dual-interface Human Dashboard, WebMCP Chat Copilot, and Consent Gate modal`
- **Tasks:**
  1. Style the dark-theme 2-column responsive layout in [index.css](./src/index.css).
  2. Build [ConsentModal.jsx](./src/components/ConsentModal.jsx) (displays JSON payload + Approve/Deny actions).
  3. Build [EvidenceDashboard.jsx](./src/components/EvidenceDashboard.jsx) (telemetry cards, manual appeal form, appeals list, and audit log).
  4. Build [ChatCopilot.jsx](./src/components/ChatCopilot.jsx) (chat pane + 4 quick-test actions including Injection Attack).
  5. Wire everything together in [App.jsx](./src/App.jsx) using Promise resolver `requestInAppConsent`.
- **Output:** Fully interactive parallel Human UI + WebMCP Copilot interface.

### Phase 6 — Automated Tests, Code Contract Docs & Build (`9828099`)
- **Commit:** `test & docs: add WebMCP Zod/injection defense tests and Slide 31 Code Contract README`
- **Tasks:**
  1. Write security test suite in [webmcp.security.test.js](./tests/webmcp.security.test.js) covering valid sanitized payloads and prompt-injection rejection.
  2. Author [README.md](./README.md) with the 2-column Code Contract table (Part 2, Slide 31).
  3. Run `npm test` (2/2 pass) and `npm run build` (`dist/` build succeeds).
- **Output:** Complete Homework 2 submission across 6 atomic commits.

### Phase 7 — Engineering & Audit Governance Docs (English Standardization)
- **Tasks:** Maintain and standardize [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md), [project-rules.md](./project-rules.md), [AI_FAILURE_AUDIT.md](./AI_FAILURE_AUDIT.md), [TASK_DECOMPOSITION.md](./TASK_DECOMPOSITION.md), and source-code comments in English.

---

## 3. Acceptance Criteria Matrix (Part 2, Slide 31)

| Criterion (Slide 31) | Implementation | Verification Method |
| :--- | :--- | :--- |
| **3 Typed WebMCP Tools** (`queryEvidenceTelemetry`, `compareBanTimeline`, `draftCommunityAppeal`) | `src/webmcp/schemas.js`, `src/hooks/useWebMCPTools.js` | Trigger the 3 test actions in `ChatCopilot` or inspect `registeredTools` chips in the header. |
| **Clean Lifecycle & Fallback Guard** (`'modelContext' in navigator`, `unregisterTool()`) | `src/hooks/useWebMCPTools.js` | Open app in standard browser → renders `WebMCP Fallback Mode: ACTIVE` without crashing. |
| **Human-in-the-Loop Consent Gate** (`client.requestUserInteraction()`) | `src/hooks/useWebMCPTools.js`, `src/components/ConsentModal.jsx`, `src/App.jsx` | Trigger `draftCommunityAppeal` → test **Deny Mutation** (no appeal added) and **Approve & Commit** (appeal + audit log committed). |
| **Agent Discovery & Policy Directives** (`/llms.txt`, `/robots.txt`) | `public/llms.txt`, `public/robots.txt` | Visit `http://localhost:5173/llms.txt` & `/robots.txt`; verify `dist/llms.txt` & `dist/robots.txt`. |
| **Zero Silent Mutations & Prompt-Injection Defense** | `src/security/injectionDefense.js`, `src/webmcp/schemas.js`, `tests/webmcp.security.test.js` | Run `npm test` (2/2 pass) and click **Test Injection Attack** in `ChatCopilot`. |
| **6 Atomic Git Commits** | `git log --oneline` | Verify clean commits from `3133dcd` to `9828099`. |
