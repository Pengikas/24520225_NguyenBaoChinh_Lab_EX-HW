## Summary
<!-- Describe what changed and why -->

## Verification Gates Checklist (Anti-Instability Tax)
- [ ] Gate 1: `npm run typecheck` (`tsc --noEmit`) passed with 0 errors
- [ ] Gate 2: `npm run lint` (`ESLint`) passed with 0 errors
- [ ] Gate 3: `npm run test:unit` (`Vitest`) passed (includes bug-reproduction test for fixes)
- [ ] Gate 4: `npm run test:e2e` (`Playwright`) passed across core user flows
- [ ] Audited all AI-generated code against `AGENTS.md` (root & sub-package scope)
- [ ] Verified WCAG 2.2 AA compliance (`<button>`, `aria-pressed`, `aria-label`, `<label htmlFor>`)
