# Homework 4 Code Contract: Signed Media Social Platform

Extends **Homework 1** (`#JusticeForHimassTanVuu` Media Social Platform) to enforce 100% symbol, route, and architectural compliance with the **Homework 4 Code Contract (Part 2, Slide 30)** (`24520225_NguyenBaoChinh_Lab06_HW4`).

## Architecture Overview

```mermaid
flowchart LR
  UI["React 19 App (EvidencePostCard + PostCard)"] -->|"POST /sign-cloudinary (Bearer Token)"| Auth["verifyFirebaseToken (HTTP 401 Guard)"]
  Auth --> Sign["server/src/routes/cloudinarySign.ts"]
  Sign -->|"folder: evidence-feed, ttl: 3600"| Cloud["cloudinary.utils.api_sign_request"]
  UI -->|"img loading=lazy, button aria-pressed"| A11y["WCAG 2.2 AA Feed (0 Console Errors)"]
```

## Key Contract Additions (Over HW1)
- **`server/src/middleware/auth.ts`**: Exported `verifyFirebaseToken` alias enforcing Zero-Trust `HTTP 401 Unauthorized` on unauthenticated calls.
- **`server/src/routes/cloudinarySign.ts`**: Exposes `POST /sign-cloudinary` (and `/api/v2/media/sign-cloudinary`) returning signed params for `folder: 'evidence-feed'` with strict 1-hour ephemeral `ttl: 3600`.
- **`client/src/types/post.ts` & `client/src/components/EvidencePostCard.tsx`**: Semantic `<article className="evidence-card">`, `<header className="flex justify-between">`, `<time dateTime>`, `<img loading="lazy" className="media-preview">`, and `<button aria-pressed={verified}>`.

## Quick Start & Verification
```bash
cp .env.example server/.env
npm install
npm run typecheck
npm run audit:legacy
npm run dev:server   # http://localhost:5050
npm run dev:client   # http://localhost:5173
```

## Evidence Summary (Strictly 1-to-1)
See `evidence/HW4_EVIDENCE_REPORT.md` and `evidence/hw4_00_cli_contract_verification_log.txt`:
- `hw4_01_zero_trust_401_token_validation.png` — Unauthenticated `POST /sign-cloudinary` rejected with `HTTP 401`
- `hw4_02_ephemeral_ttl_3600_signature.png` — Authenticated `HTTP 200` signed response with `folder: "evidence-feed"` and `ttl: 3600`
- `hw4_03_wcag_evidence_post_card_a11y.png` — `EvidencePostCard` WCAG 2.2 AA (`loading="lazy"`, `aria-pressed="true"`, 0 console errors)
