# Project Governance & Workflow Protocols — Homework 1 (`project-rules.md`)

> **MANDATORY ENGINEERING GOVERNANCE CONTRACT — LAB 04 HOMEWORK 1**
> This document defines the development workflow, atomic Git commit rules, verification gates, full-stack security & accessibility standards, and Git safety protocols for **Homework 1: Full-Stack Interactive Card-Swipe Deck — "Dating Without Commitment" ('Hen Ho Nhung Khong Yeu' Edition)** (`24520225_NguyenBaoChinh_Lab04_HW1`).
>
> Companion Homework 1 Documents:
> - [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md)
> - [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
> - [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)

---

## 1. Strict 4-Stage Contract-First Loop

Every full-stack feature, API endpoint, Mongoose model, and interactive React gesture in Homework 1 is governed by the **Strict 4-Stage Contract-First Loop**:

```text
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   [1] CONTRACT   │ ──► │  [2] FAIL TEST   │ ──► │  [3] IMPLEMENT   │ ──► │   [4] REFACTOR   │
│  Define API, DB  │     │  Verify missing  │     │  Write minimal   │     │  Clean code, UX  │
│  & UI Contracts  │     │  route/behavior  │     │  code to pass    │     │  & keep lint 0   │
└──────────────────┘     └──────────────────┘     └──────────────────┘     └──────────────────┘
```

1. **`[1] Contract` — Define API, Schema, and State Specifications**:
   - **Database Schemas**: Define `Profile` (`name`, `age`, `bio`, `vibe`, `imageUrl`) and `Swipe` (`profileId` ref `Profile`, `action` enum `['LIKE', 'PASS', 'SUPER']`, `timestamps: true`).
   - **REST Endpoints**: Define `GET /api/profiles` (`200 OK` JSON array via `.lean()`) and `POST /api/swipe` (`201 Created` or `400 Bad Request` on invalid payload).
   - **Frontend State & Gesture Contract**: Define the LIFO `history` stack (`{ profile, action }[]`), synchronous derived state (`remainingCards`, `currentCard`, `nextCard`, asymmetric `score`), and dual Keyboard + 4-way Pointer gesture contracts (`Left -> PASS`, `Right -> LIKE`, `Up -> SUPER`, `Down -> UNDO`).
2. **`[2] Fail Test` — Verify Baseline Failure / Anti-Pattern Checks**:
   - Confirm server refuses startup when `MONGODB_URI` is missing, `POST /api/swipe` rejects invalid actions with `HTTP 400`, and `oxlint` catches impure render helpers.
3. **`[3] Implement` — Write Minimal, Resilient Full-Stack Code**:
   - Implement Express 5 + Mongoose 8 backend (`server/server.js`, `server/seed.js`) and React 19 + React Router v7 client (`useSwipeDeck.js`, `SwipeDeck.jsx`).
4. **`[4] Refactor` — Polish Interactive Animations & Maintain Zero Warnings**:
   - Add smooth 4-directional card drag physics, directional stamp badges (`♥ LIKE`, `✕ PASS`, `★ SUPER`, `↺ UNDO`), stacked next-card preview, pure animation sequence keys, and verify `npm run lint` + `npm run build`.

---

## 2. Atomic Git Commits

Every milestone in Homework 1 must be recorded as an isolated, atomic Git commit following Conventional Commits.

### 2.1. Mandatory Conventional Commit Examples

```bash
init: scaffold repo structure and governance docs
feat(server): add Express API and Mongoose 8 models for profiles and swipes
feat(client): implement SwipeDeck with dual listeners, LIFO undo, and derived score
refactor: localize UI, code comments, and seed data to English
feat(client): add interactive 4-way drag animations and swipe-down undo gesture
docs: complete architecture, task decomposition, governance, and AI failure audit
```

### 2.2. Commit Discipline Rules
- **One Isolated Scope Per Commit**: Separate repository scaffolding (`21ea45d`), backend persistence (`51f5efe`), frontend deck implementation (`b613636`), localization (`69e0aaf`), interactive swipe animations, and documentation.
- **Never Commit Secrets**: `.env` files and `node_modules/` must remain excluded via `.gitignore`; only `.env.example` may be tracked.
- **No History Rewriting**: Never execute `git commit --amend`, `git reset --hard`, or `git rebase` on committed history.
- **No Force Pushing**: Never execute `git push --force`.

---

## 3. Mandatory Verification Gates

Before finalizing any milestone in `24520225_NguyenBaoChinh_Lab04_HW1`, all verification gates must pass:

1. **Client Static Analysis Gate (`oxlint`)**: `cd client && npm run lint` must exit with code `0` (`0 warnings and 0 errors`, including React Compiler purity rules).
2. **Client Production Build Gate (`vite build`)**: `cd client && npm run build` must exit with code `0` and bundle cleanly into `client/dist/`.
3. **Environment & Security Gate**:
   - `server/server.js` must throw immediately if `process.env.MONGODB_URI` is undefined (zero hardcoded database URIs).
   - CORS must restrict origin via `process.env.CLIENT_ORIGIN || 'http://localhost:5173'`.
4. **Mongoose 8 Compliance Gate**:
   - `mongoose.connect(process.env.MONGODB_URI)` must **not** pass deprecated `useNewUrlParser` or `useUnifiedTopology` options.
   - Read-only profile queries must use `.lean()` for plain JavaScript object serialization performance.
5. **Derived State Purity Gate**:
   - `SwipeDeck.jsx` must **not** use `useEffect` to synchronize `remainingCards`, `currentCard`, or `score` from `history` and `profiles`.
6. **WCAG Accessibility & Dual-Input Gate**:
   - Loading and error states must expose `role="status"` (`aria-busy="true"`) and `role="alert"`.
   - Every control button (`Pass`, `Undo`, `Super`, `Like`) must include an explicit `aria-label` documenting its keyboard shortcut, and the deck must be fully operable via both keyboard (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown` / `Backspace`) and pointer/touch drag gestures.

---

## 4. Code Quality & Architectural Rules

- **Frontend (`client/`)**:
  - Use React 19 functional components and custom hooks (`useSwipeDeck` with `AbortController` fetch cleanup).
  - Compute derived deck state synchronously during render (`swipedIds`, `remainingCards`, `currentCard`, `nextCard`, `score`).
  - Enforce asymmetric scoring strictly as `LIKE: +10`, `SUPER: +20`, `PASS: -5`, automatically recalculated when popping from the LIFO `history` stack on Undo.
  - Use Unified Pointer Events (`onPointerDown`, `onPointerMove`, `onPointerUp`, `onPointerCancel` with `setPointerCapture`) and `touch-action: none` for cross-device mouse and touch parity.
- **Backend (`server/`)**:
  - Use ES Modules (`"type": "module"`), Express 5, and Mongoose 8 `async/await` handlers wrapped in `try/catch`.
  - Validate request payloads (`profileId` presence and `['LIKE', 'PASS', 'SUPER'].includes(action)`) before writing to MongoDB.

---

## 5. AI Collaboration Rules

- **Inspect Before Modifying**: Always inspect `client/package.json`, `server/package.json`, `.env.example`, and existing source modules before introducing edits.
- **Zero Fabrication**: Document only real endpoints, schemas, commits, and verification outputs present in `24520225_NguyenBaoChinh_Lab04_HW1`.
- **Non-Destructive Evolution**: Never delete existing project files or strip existing accessibility attributes, keyboard shortcuts, or persistence logic when adding UI enhancements.

---

## 6. Evidence Governance

All engineering evidence for Homework 1 must be reproducible from the workspace:
- `cd server && node seed.js` seeding 4 sample profiles into MongoDB (`hhnky_db`).
- `GET http://localhost:4000/api/profiles` and `POST http://localhost:4000/api/swipe` HTTP responses and MongoDB `swipes` collection documents.
- `cd client && npm run lint` (`oxlint`: `0 warnings, 0 errors`) and `cd client && npm run build` (`vite v8.4.0` bundle output).
- Actual Git history (`git log --oneline`).

---

## 7. Git Safety Protocol

Before running any Git operation, execute:

```bash
git status --short
git branch --show-current
git log --oneline -10
```

Never execute destructive Git commands (`git reset --hard`, `git clean -fd`, `git checkout -- .`) or stage `.env` files containing credentials.
