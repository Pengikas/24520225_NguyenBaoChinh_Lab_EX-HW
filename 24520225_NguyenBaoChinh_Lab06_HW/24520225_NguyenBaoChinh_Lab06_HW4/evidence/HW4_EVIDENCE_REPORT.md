# Homework 4 Code Contract — Evidence Report (Strictly 1-to-1 Unique)

| # | Architectural Directive & Contract Guarantee | Dedicated Unique Evidence File | Status |
| :---: | :--- | :--- | :---: |
| 1 | Zero-Trust Token Validation (`POST /sign-cloudinary` -> `HTTP 401 Unauthorized`) | `./hw4_01_zero_trust_401_token_validation.png` | PASS |
| 2 | Strict Ephemeral TTL (`TTL = 3600s`, `folder: "evidence-feed"`, signed payload) | `./hw4_02_ephemeral_ttl_3600_signature.png` | PASS |
| 3 | WCAG 2.2 AA Accessibility (`EvidencePostCard`: `loading="lazy"`, `aria-pressed="true"`, 0 console errors) | `./hw4_03_wcag_evidence_post_card_a11y.png` | PASS |

---

## 1. Zero-Trust Token Validation (`HTTP 401 Unauthorized`)
![HW4 Evidence 1 — Zero-Trust HTTP 401](./hw4_01_zero_trust_401_token_validation.png)

## 2. Strict Ephemeral TTL (`TTL = 3600s`)
![HW4 Evidence 2 — Strict Ephemeral TTL 3600s](./hw4_02_ephemeral_ttl_3600_signature.png)

## 3. WCAG 2.2 AA Accessibility (`EvidencePostCard.tsx`)
![HW4 Evidence 3 — WCAG 2.2 AA EvidencePostCard](./hw4_03_wcag_evidence_post_card_a11y.png)
