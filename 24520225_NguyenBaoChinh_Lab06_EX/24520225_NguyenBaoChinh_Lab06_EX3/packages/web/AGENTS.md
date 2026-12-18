# AGENTS.md — packages/web (Frontend Scope)

> Scope precedence: Rules in this file override root `AGENTS.md` for all files under `packages/web/`.

## Frontend Architecture Rules
- Use **React 19** (`createRoot` from `react-dom/client`) and **Vite**.
- Validate all user form inputs with **Zod** schemas in `src/schemas/` before submission.
- Keep clear boundaries between pure schema/state modules and UI components.

## WCAG 2.2 AA Accessibility Mandate (European Accessibility Act)
- All interactive controls MUST be semantic `<button type="button">` or `<button type="submit">` elements — NEVER clickable `<div>` or `<span>`.
- Toggle actions MUST expose dynamic `aria-pressed` and descriptive `aria-label` attributes.
- Every `<input>` MUST be linked to a `<label htmlFor={id}>` generated via React `useId()`.
- Forms MUST handle submission via native `<form onSubmit={...}>`.

## Local Verification
- Typecheck: `npx tsc -p packages/web/tsconfig.json --noEmit`
- E2E Verification: `npm run test:e2e`
