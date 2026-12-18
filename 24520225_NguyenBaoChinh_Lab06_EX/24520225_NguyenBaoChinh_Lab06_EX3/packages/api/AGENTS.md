# AGENTS.md — packages/api (Backend & Security Scope)

> Scope precedence: Rules in this file override root `AGENTS.md` for all files under `packages/api/`.

## Security & Hardening Rules
- Treat all incoming payloads, headers, and query parameters as untrusted; validate strictly with **Zod**.
- Enforce XSS output sanitization and constant-time CSRF/session token verification (`crypto.timingSafeEqual`).
- Never return raw stack traces to clients; emit structured error spans compatible with OpenTelemetry/Sentry.

## Testing Mandate
- Every security guardrail or bug fix MUST include a deterministic Vitest reproduction test in `packages/api/src/__tests__/`.
- Run: `npm run test:unit`
