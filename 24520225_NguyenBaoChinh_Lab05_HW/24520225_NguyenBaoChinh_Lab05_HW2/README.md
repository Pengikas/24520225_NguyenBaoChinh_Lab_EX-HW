# Homework 2: Agentic WebMCP Evidence & Chat Copilot (UIT // S3T Lab 5)

Dual-Interface Web App serving both Human Users & Browser AI Agents (W3C WebMCP 2026).

## Quick Start
```bash
npm install
npm test
npm run dev
```
Open `http://localhost:5173`, `/llms.txt`, and `/robots.txt`.

## 2-Column Code Contract Specification (Part 2, Slide 31)

| 3 Typed WebMCP Tools (Imperative API) | Agentic Safety & Acceptance Criteria |
| :--- | :--- |
| `queryEvidenceTelemetry` (`readOnlyHint: true`): Returns `fps`, `fpsStabilityPct`, `verticalRecoilDeg`, `syncOffsetMs`. | **Human-in-the-Loop Consent Gate:** Every write action invokes `client.requestUserInteraction()` before committing state. |
| `compareBanTimeline` (`readOnlyHint: true`): Compares Sept 23, 2026 server ban logs against 60fps handcam POV proof. | **Agent Discovery & Policy Directives:** Deployed `/public/llms.txt` (verified endpoints `GET /api/v2/reels`, `GET /api/v2/reels/:id/telemetry`, Mutation Restriction, Read Autonomous `100 req/min`) + strict `/public/robots.txt`. |
| `draftCommunityAppeal` (`readOnlyHint: false`): Strict Zod + JSON `inputSchema` validation before execution. | **Zero Silent Mutations & Injection Defense:** Prompt-injection regex gate + HTML/control-char sanitization + audit log. |
| **Clean Lifecycle & Fallback Guard:** Registered in `useEffect`, cleaned up via `unregisterTool()` on unmount, guarded by `'modelContext' in navigator`. | **Deliverables:** Dual-interface live demo + automated security tests + Git commit history. |
