# Engineering Rules & AI Agent Governance (`project-rules.md`)

Mandatory rules governing **Homework 2: Agentic WebMCP Evidence & Chat Copilot (W3C WebMCP 2026)** to ensure strict consistency between the Human UI and the Agentic WebMCP interface.

---

## Rule 1 — Dual-Interface Single Source of Truth
- Every data read or write initiated from the **Human UI** (`EvidenceDashboard`, `ChatCopilot`) or a **Browser AI Agent** (`navigator.modelContext`) **must** go through the 3 centralized executors in [useWebMCPTools.js](./src/hooks/useWebMCPTools.js):
  - `executeQueryEvidence` (`readOnlyHint: true`)
  - `executeCompareTimeline` (`readOnlyHint: true`)
  - `executeDraftAppeal` (`readOnlyHint: false`)
- UI components are **prohibited** from calling `setAppeals(...)` directly or mutating evidence state outside `useWebMCPTools`.

## Rule 2 — Zero Silent Mutations (Human-in-the-Loop Consent Gate)
- Every state-mutating WebMCP tool (`readOnlyHint: false`) **must** invoke `client.requestUserInteraction(() => requestInAppConsent(payload))` before writing state.
- Commits to `appeals` are allowed only when `ConsentModal` resolves with `approved === true` (`consentVerified: true`).
- When the user clicks **Deny Mutation** (`false`), the operation must abort with zero changes to `appeals` and record `WRITE_DENIED` / `CANCELLED_BY_HUMAN` in `auditLog`.

## Rule 3 — Contract-First Validation & Prompt-Injection Defense
- All tool inputs must be validated via `.safeParse()` from [schemas.js](./src/webmcp/schemas.js) before executing business logic.
- `WEBMCP_JSON_SCHEMAS` registered on `navigator.modelContext` must stay strictly synchronized with the Zod schemas (`queryEvidenceSchema`, `compareTimelineSchema`, `draftAppealSchema`) and enforce `additionalProperties: false`.
- All untrusted string inputs (chat stream, `authorName`, `statement`) must pass through [injectionDefense.js](./src/security/injectionDefense.js):
  - Run `detectPromptInjection()` to block override/bypass directives (`ignore previous instructions`, `bypass consent`, `auto-approve`, `<system>`/`<script>` tags, etc.).
  - Strip control characters and HTML/XML tags via `sanitizeUntrustedText()`.
  - Wrap quarantined strings via `wrapUntrustedBoundary()` before rendering warning messages.

## Rule 4 — Clean WebMCP Lifecycle & Browser Fallback Guard
- Always guard access to the WebMCP API with `'modelContext' in navigator` (never assume the browser has experimental W3C WebMCP flags enabled).
- Register all 3 tools inside `useEffect` and invoke `unregisterTool(name)` for every registered tool inside the cleanup function on unmount.
- When `'modelContext' in navigator` is `false`, the app must operate cleanly in `FALLBACK_COPILOT` mode through `ChatCopilot` without runtime errors.

## Rule 5 — Agent Discovery & Crawler Policy
- Whenever a WebMCP tool is added, renamed, or has its parameters updated, update [public/llms.txt](./public/llms.txt) accordingly.
- Preserve the access policy in [public/robots.txt](./public/robots.txt): allow AI crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`) to read `/llms.txt` and block `/api/`, `/api/internal/`, `/admin/`, `/private/`.

## Rule 6 — ESM, Accessibility & Code Conventions
- Keep `"type": "module"` in [package.json](./package.json) and always include explicit `.js` / `.jsx` extensions in internal imports for compatibility with both Vite and `node --test`.
- Preserve established accessibility attributes in UI and CSS:
  - Modal uses `role="dialog"`, `aria-modal="true"`, `aria-labelledby`.
  - Dynamic feedback regions use `aria-live="polite"` (`ChatCopilot`) and `role="status"` (`EvidenceDashboard`).
  - Maintain clear `:focus-visible` focus rings (`outline: 3px solid var(--cyan)`).
- Source telemetry in [evidenceData.js](./src/data/evidenceData.js) is immutable (read-only); never alter telemetry numbers for demo purposes.

## Rule 7 — Verification Gate & Atomic Commits
- Before committing any change, both verification commands must pass cleanly:
  1. `npm test` (all tests in `tests/*.test.js` pass, zero skipped).
  2. `npm run build` (Vite production build succeeds and emits `dist/index.html`, `dist/llms.txt`, `dist/robots.txt`).
- Keep commits small and isolated by scope (`init`, `feat(discovery)`, `feat(security)`, `feat(webmcp)`, `feat(ui)`, `test & docs`).
