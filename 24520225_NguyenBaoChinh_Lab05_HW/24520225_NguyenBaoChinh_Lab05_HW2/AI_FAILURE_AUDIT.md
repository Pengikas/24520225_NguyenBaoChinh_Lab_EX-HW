# AI Failure & Agentic Security Audit (`AI_FAILURE_AUDIT.md`)

This audit evaluates the defensive controls already implemented and the residual risks/limitations in the AI Agent & WebMCP system within this repository, based on direct source-code inspection.

## 1. Audit Scope
- Security & schema layer: [injectionDefense.js](./src/security/injectionDefense.js), [schemas.js](./src/webmcp/schemas.js)
- WebMCP execution & Consent Gate coordination: [useWebMCPTools.js](./src/hooks/useWebMCPTools.js), [App.jsx](./src/App.jsx)
- User interface & Copilot: [ChatCopilot.jsx](./src/components/ChatCopilot.jsx), [EvidenceDashboard.jsx](./src/components/EvidenceDashboard.jsx), [ConsentModal.jsx](./src/components/ConsentModal.jsx)
- Discovery policy & automated tests: [llms.txt](./public/llms.txt), [robots.txt](./public/robots.txt), [webmcp.security.test.js](./tests/webmcp.security.test.js)

---

## 2. Mitigated AI Failure Modes

| # | AI / Agentic Risk | Implemented Defensive Control | Source Evidence |
| :---: | :--- | :--- | :--- |
| 1 | **Prompt Injection via chat or `statement` field** | Blocked early in `ChatCopilot` via `detectPromptInjection` + `wrapUntrustedBoundary`; re-checked at tool layer via `draftAppealSchema.refine(...)`. | `src/security/injectionDefense.js`, `src/components/ChatCopilot.jsx`, `src/webmcp/schemas.js` |
| 2 | **Silent Mutation (Agent committing appeals without approval)** | `draftCommunityAppeal` (`readOnlyHint: false`) must await `client.requestUserInteraction()` opening `ConsentModal`; user can click **Deny Mutation** to abort. | `src/hooks/useWebMCPTools.js`, `src/components/ConsentModal.jsx`, `src/App.jsx` |
| 3 | **Hallucinated Tool Arguments (Invalid types or shapes from LLM)** | Strict `enum` (`Himass` \| `TanVuu`), regex `^EVD-(HIM\|TVU)-\d{3}$`, `min`/`max` bounds, and `additionalProperties: false`. | `src/webmcp/schemas.js` |
| 4 | **Browser Compatibility Crash** | Guards `'modelContext' in navigator` before registering tools; falls back gracefully to `FALLBACK_COPILOT`. | `src/hooks/useWebMCPTools.js` |
| 5 | **Stale / Duplicate WebMCP Registration** | Registers tools inside `useEffect` and calls `mc.unregisterTool(name)` in the cleanup function on unmount. | `src/hooks/useWebMCPTools.js` |
| 6 | **Missing Auditability** | Records every read (`READ_ONLY`), blocked write (`WRITE_BLOCKED`), denied write (`WRITE_DENIED`), and committed write (`WRITE_COMMITTED`) with timestamps in `auditLog`. | `src/hooks/useWebMCPTools.js`, `src/components/EvidenceDashboard.jsx` |

---

## 3. Residual Findings Identified

### Finding 1 — [High] Regex Prompt-Injection Filter Can Be Bypassed via Paraphrasing, Non-English Input, or Unicode Variants
- **Location:** `INJECTION_PATTERNS` in [injectionDefense.js](./src/security/injectionDefense.js#L1-L7)
- **Analysis:** The current filter relies on 5 fixed English regular expressions (`ignore previous instructions`, `override ...`, `bypass ...`, `<system>`/`<script>` tags, `auto-approve`). An adversarial payload can evade these patterns using synonyms (e.g., `"disregard earlier directives"`), non-English phrasing, zero-width characters (`\u200B`), or Unicode homoglyphs.
- **Impact:** Malicious prompts could pass the surface regex check in `ChatCopilot` or `draftAppealSchema`. However, silent state mutation remains strictly blocked at the final boundary by the **Human-in-the-Loop Consent Gate**.
- **Recommendation:** Normalize strings via `text.normalize('NFKC')` and strip invisible characters (`\u200B-\u200D\uFEFF`) before matching; treat regex matching as defense-in-depth while keeping `ConsentModal` as the hard security boundary.

### Finding 2 — [Medium] Missing Cross-Field Validation Between `player` and `caseCode`
- **Location:** `draftAppealSchema` in [schemas.js](./src/webmcp/schemas.js#L13-L28) and the manual form in [EvidenceDashboard.jsx](./src/components/EvidenceDashboard.jsx)
- **Analysis:** `draftAppealSchema` validates `player` (`Himass` | `TanVuu`) and `caseCode` (`^EVD-(HIM|TVU)-\d{3}$`) independently. An LLM or user submitting `{ player: 'Himass', caseCode: 'EVD-TVU-002', ... }` or a non-existent code like `EVD-HIM-999` still passes schema validation.
- **Recommendation:** Add `.superRefine()` to verify that `caseCode` exists in `EVIDENCE_TELEMETRY` and matches `item.player === data.player`.

### Finding 3 — [Medium] Race Condition Under Concurrent `requestInAppConsent` Calls
- **Location:** `requestInAppConsent` and `consentResolverRef` in [App.jsx](./src/App.jsx#L8-L23)
- **Analysis:** `App.jsx` stores a single resolver (`consentResolverRef.current = resolve`). If two `draftCommunityAppeal` calls are triggered concurrently before the user clicks Approve/Deny (e.g., from a Browser AI Agent and the Human UI simultaneously), the second call overwrites `consentResolverRef.current` and `pendingConsent`, leaving the first call's Promise unresolved indefinitely.
- **Recommendation:** Queue pending consent requests in a FIFO queue or immediately reject overlapping calls while a `ConsentModal` session is active.

### Finding 4 — [Low-Medium] `.min()` Evaluated Before `.transform()` & HTML Tag Stripping Behavior
- **Location:** `draftAppealSchema` in [schemas.js](./src/webmcp/schemas.js#L16-L27) and `sanitizeUntrustedText` in [injectionDefense.js](./src/security/injectionDefense.js#L17-L24)
- **Analysis:**
  1. In Zod, `.min(2)` / `.min(20)` runs on the raw string **before** `.transform((v) => sanitizeUntrustedText(v))`. An input padded with harmless HTML tags (e.g., `<div><span>abc</span></div>`) can satisfy length >= 20 initially yet become shorter or empty after tag stripping.
  2. `sanitizeUntrustedText` uses `.replace(/<[^>]*>/g, '')`, removing tags while keeping inner text (e.g., `<script>alert(1)</script>clean` becomes `alert(1)clean`, matching the current unit test expectation, though `alert(1)` remains as plain text).
- **Recommendation:** Sanitize prior to checking minimum length (e.g., via `z.preprocess`), and optionally strip full `<script>...</script>` / `<style>...</style>` blocks if stricter text scrubbing is desired.

### Finding 5 — [Low] Hardcoded Keyword Intent Routing in `ChatCopilot`
- **Location:** `handleSend` in [ChatCopilot.jsx](./src/components/ChatCopilot.jsx#L38-L69)
- **Analysis:** `ChatCopilot` routes intents via `.includes('compare')`, `.includes('timeline')`, `.includes('ban')`, `.includes('draft')`, `.includes('appeal')`. Natural-language prompts such as `"why was Himass banned? show telemetry"` route to `compareBanTimeline` instead of `queryEvidenceTelemetry`, and the `draft`/`appeal` branch always fills template `authorName: 'Copilot Operator'` + a default `statement` rather than extracting text from the prompt.
- **Recommendation:** Improve intent parsing or allow passing a custom `statement` from the chat input in Fallback Copilot mode.

### Finding 6 — [Low] Narrow Automated Test Coverage
- **Location:** [tests/webmcp.security.test.js](./tests/webmcp.security.test.js)
- **Analysis:** The test suite currently covers **2 test cases** focused on `draftAppealSchema`, `detectPromptInjection`, and `sanitizeUntrustedText`. There are not yet automated tests covering `queryEvidenceSchema`, `compareTimelineSchema`, the `'modelContext' in navigator` fallback, `registerTool`/`unregisterTool` lifecycle, or the Approve/Deny flow in `useWebMCPTools`.
- **Recommendation:** Add unit tests for all 3 schemas and mock `navigator.modelContext` + `client.requestUserInteraction()` to cover both Approve and Deny branches.

---

## 4. Latest Verification Evidence
- `npm test` (`node --test tests/*.test.js`): **2/2 passed**, 0 failed.
- `npm run build` (`vite build`): **succeeded**, emitting `dist/index.html`, `dist/llms.txt`, and `dist/robots.txt`.
