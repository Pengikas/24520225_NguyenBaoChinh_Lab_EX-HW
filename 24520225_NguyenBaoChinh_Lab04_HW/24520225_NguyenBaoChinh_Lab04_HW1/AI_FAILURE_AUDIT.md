# AI Failure Audit — Homework 1: Full-Stack Interactive Card-Swipe Deck ("Dating Without Commitment")

## 1. Project Context

This audit evaluates **Homework 1 (`24520225_NguyenBaoChinh_Lab04_HW1`)** — **Full-Stack Interactive Card-Swipe Deck ('Hen Ho Nhung Khong Yeu' / "Dating Without Commitment" Edition)**, the capstone full-stack assignment of Lab 04 (MSIS207 Web Application Development):
- **Upstream Architectural Foundations (Lab 04 Exercises 1.1–1.3)**:
  - *Exercise 1.1*: Accessible WAI-ARIA loading states (`aria-busy="true"`).
  - *Exercise 1.2*: Declarative React Router v7 `<BrowserRouter>` + `<Routes>` architecture and semantic `<dl>/<dt>/<dd>` description lists.
  - *Exercise 1.3*: Elimination of redundant `useEffect` state-synchronization chains in favor of **purely synchronous derived state** during render.
- **Homework 1 Scope**: Combines these frontend best practices with a **Dual Keyboard/4-Way Pointer Gesture Engine**, a **LIFO Undo Stack**, **Asymmetric Derived Scoring**, and an **Express 5 + Mongoose 8 Persistence Layer**.

Companion Homework 1 Documents:
- [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md)
- [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
- [`project-rules.md`](./project-rules.md)

---

## 2. Homework 1 Core Requirements Checklist

1. **Dual Keyboard / Pointer Event Listener**:
   - Responsive swipe operations across desktop keyboards (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown` / `Backspace`), accessible buttons, and 4-directional pointer/touch drag gestures (`Left -> PASS`, `Right -> LIKE`, `Up -> SUPER`, `Down -> UNDO`) with real-time card physics and visual stamp feedback.
2. **LIFO Undo Stack**:
   - Dedicated `history` stack (`useState([])`) restoring swiped cards in exact Last-In-First-Out sequence, operable both while cards remain and from the empty-deck screen.
3. **Asymmetric Score Calculation via Purely Derived State**:
   - Dynamic metrics (`LIKE: +10`, `SUPER: +20`, `PASS: -5`, `Swiped` count, `Remaining` count, `currentCard`, `nextCard`) computed synchronously during render without `useEffect`.
4. **Full-Stack Persistence Layer**:
   - Express 5 + Mongoose 8 backend (`GET /api/profiles` with `.lean()`, `POST /api/swipe` with enum validation and `try/catch`), environment variable security guard (`MONGODB_URI`), and MongoDB seeding (`seed.js`).

---

## 3. Expected Specification vs. Actual Implementation

| Architectural Dimension | Expected Specification | Actual Implementation in `24520225_NguyenBaoChinh_Lab04_HW1` | Audit Verdict |
| :--- | :--- | :--- | :---: |
| **Dual Keyboard & 4-Way Pointer Gestures** | Support keyboard shortcuts + pointer/touch swiping for Pass, Like, Super, and Undo | `SwipeDeck.jsx` binds `onKeyDown` (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`/`Backspace`) and `onPointerDown`/`Move`/`Up`/`Cancel` (`setPointerCapture`) with `65px` threshold, live `translate3d` + `rotate` transforms, directional stamps, and fly-out/undo animations. | **MATCHES** |
| **LIFO Undo Stack** | Dedicated LIFO stack restoring swiped cards in sequence | `const [history, setHistory] = useState([])` pushes `{ profile, action }` on swipe and pops via `prev.slice(0, -1)` in `undoLastSwipe()`, sliding the restored card back onto the top of the deck. | **MATCHES** |
| **Asymmetric Derived Score** | Purely derived state (`LIKE +10`, `SUPER +20`, `PASS -5`), zero `useEffect` sync | `SwipeDeck.jsx` computes `swipedIds`, `remainingCards`, `currentCard`, `nextCard`, and `score = history.reduce(...)` synchronously during render with zero `useEffect` hooks in the component. | **MATCHES** |
| **Mongoose 8 & Express 5 Persistence** | `async/await` models, `.lean()` reads, validated writes, no hardcoded URI or legacy flags | `server/server.js` enforces `if (!process.env.MONGODB_URI) throw new Error(...)`, connects cleanly with `mongoose.connect(process.env.MONGODB_URI)`, serves `Profile.find().lean()`, and validates `POST /api/swipe` inside `try/catch`. | **MATCHES** |

---

## 4. AI Failure Modes, Incorrect Assumptions & Architectural Problems Audited

### 4.1. Incorrect Assumptions Avoided
- **No Destructive File Deletion or Schema Drift**: When upgrading the gesture system with 4-way visual drag/fly-out/undo animations, existing hooks (`useSwipeDeck.js`), backend routes (`server.js`), Mongoose models (`Profile.js`, `Swipe.js`), and WCAG button controls were preserved intact without deleting any workspace files.
- **No Client-Server Undo Over-Engineering**: Because `POST /api/swipe` logs an immutable event audit trail while Undo is specified as a client-side **LIFO Undo Stack**, the implementation cleanly restores deck state and derived score from `history` without inventing unauthorized `DELETE` endpoints.

### 4.2. Audited AI Failure Modes (Caught & Prevented)

| ID | Failure Mode | Root Cause | Impact | Detection | Prevention / Resolution |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **HW1-AF01** | **Impure `Date.now()` Call Flagged by React Compiler Purity Lint** | Generating unique animation keys for `exitingCard` and `undoAnimId` via `Date.now()` inside component handlers triggers `oxlint` `react(purity): Cannot call impure function during render`. | React Compiler skips memoization optimizations and `npm run lint` emits 2 purity warnings. | Detected immediately by running `cd client && npm run lint` (`oxlint`). | Replaced `Date.now()` with a pure monotonic state counter (`const [animSeq, setAnimSeq] = useState(0)`), achieving `0 warnings and 0 errors`. |
| **HW1-AF02** | **`useEffect` State Chaining for `remainingCards` & `score`** | AI generators frequently store `score`, `currentIndex`, and `remainingCards` in separate `useState` hooks synchronized via `useEffect([history, profiles])`. | Causes double-renders on every swipe/undo, transient score desynchronization, and state drift bugs (the core anti-pattern analyzed in Exercise 1.3). | Code review against `project-rules.md` Derived State Purity Gate. | Compute `swipedIds`, `remainingCards`, `currentCard`, `nextCard`, and `score` synchronously during render from `profiles` and `history`. |
| **HW1-AF03** | **Lost Pointer Release Outside Card Bounds & Snap Jump on Exit** | Naive `onMouseDown`/`onMouseUp` handlers lose tracking if the user drags fast outside the `400px` card container, and resetting `dragOffset` before exit causes the card to flash back to `(0, 0)` before flying out. | Broken swipe gestures on fast mouse/touch drags and jarring visual flicker on card release. | Interactive drag testing across card boundaries and empty-deck state. | Used `e.currentTarget.setPointerCapture?.(e.pointerId)` on `.card-stage`, `touch-action: none`, and CSS custom properties (`--from-x`, `--from-y`, `--from-rot`) so `@keyframes flyOut*` begins at the exact release coordinates; also enabled swipe-down Undo on `.empty-state`. |
| **HW1-AF04** | **Deprecated Mongoose 6/7 Flags & Hardcoded Connection Strings** | LLMs trained on older tutorials often generate `mongoose.connect('mongodb://localhost:27017/...', { useNewUrlParser: true, useUnifiedTopology: true })`. | Triggers Mongoose 8 deprecation warnings/errors and leaks environment configuration into source control. | Static inspection of `server/server.js` and `.gitignore`. | Enforced fail-fast `if (!process.env.MONGODB_URI)` guard, `dotenv/config`, `.gitignore` exclusion of `.env`, and clean `mongoose.connect(process.env.MONGODB_URI)`. |
| **HW1-AF05** | **Uncancelled `fetch` Race Condition on Component Unmount** | Calling `fetch('/api/profiles')` inside `useEffect` without an `AbortController` triggers state updates on unmounted components or duplicate requests in React `<StrictMode>`. | Potential stale state overwrites and wasted network work during `<StrictMode>` double-invocation. | Inspection of `client/src/hooks/useSwipeDeck.js`. | Passed `{ signal: controller.signal }` to `fetch`, guarded state setters with `if (!controller.signal.aborted)`, and returned `() => controller.abort()`. |
| **HW1-AF06** | **Root-Owned Local MongoDB Data Directory Permission Conflict** | Running `sudo mongod` previously left `/Users/chinh/data/db/WiredTiger*` owned by `root`, causing unprivileged `mongod` startup to fail with `Permission denied`. | Backend cannot connect to `127.0.0.1:27017` when starting MongoDB as normal user. | Inspected `ls -la ~/data/db` ownership before launching daemon. | Launched `mongod` with a clean user-owned `--dbpath /Users/chinh/mongodb/data` and verified schema seeding via `node seed.js`. |

---

## 5. Verification Matrix (Homework 1)

Every verification check below was executed directly in `24520225_NguyenBaoChinh_Lab04_HW1`:

| Requirement | Verification Method | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **Oxlint Static & Purity Analysis** | `cd client && npm run lint` | `0 warnings and 0 errors` | `Found 0 warnings and 0 errors` across 5 files (104 rules) | **PASS** |
| **Vite 8 Production Build** | `cd client && npm run build` | Clean production bundle in `client/dist/` | Built `dist/index.html`, `dist/assets/index-*.css` (`4.16 kB`), and `dist/assets/index-*.js` (`264.17 kB`) in `~700ms` | **PASS** |
| **MongoDB Seed & Mongoose 8 Connection** | `cd server && node seed.js` & `node server.js` | Seeds 4 profiles & logs `Connected to MongoDB` | Output `Seeded profiles successfully!` and `Server running on http://localhost:4000` | **PASS** |
| **4-Way Gesture & Keyboard Parity** | Inspect `SwipeDeck.jsx` & `index.css` | Left (`PASS`), Right (`LIKE`), Up (`SUPER`), Down (`UNDO`) via drag & keys | Verified `getGestureIntent()`, `handlePointerDown/Move/Up`, `handleKeyDown`, directional stamps, and animations | **PASS** |
| **Purely Derived Score & LIFO Undo** | Inspect `SwipeDeck.jsx` | Zero `useEffect`; `LIKE +10`, `SUPER +20`, `PASS -5`; LIFO `history.slice(0, -1)` | Verified synchronous `score`, `remainingCards`, `currentCard`, `nextCard` derivation | **PASS** |
| **WCAG Roles & ARIA Labels** | Inspect `SwipeDeck.jsx` | `role="status"`, `role="alert"`, `aria-label` on section and all 4 buttons | Verified all semantic roles, `tabIndex={0}`, `aria-busy`, and button `aria-label` attributes | **PASS** |

---

## 6. Key Engineering Lessons Learned

1. **Derived State Eliminates Synchronization Bugs**: Computing `remainingCards`, `currentCard`, `nextCard`, and asymmetric `score` directly from `profiles` and the LIFO `history` stack makes Undo trivial (`prev.slice(0, -1)`) — restoring a card automatically restores the exact score and remaining count in a single render pass.
2. **Seamless Gesture-to-Keyframe Handoff Requires Coordinate Continuity**: Passing live pointer release offsets (`--from-x`, `--from-y`, `--from-rot`) into CSS `@keyframes` eliminates the visual jump between interactive dragging and exit animations while keeping React state updates immediate.
3. **React 19 Purity Linters Catch Subtle Non-Determinism**: Running `oxlint` exposed `Date.now()` inside component closures; replacing wall-clock timestamps with a pure state sequence counter (`animSeq`) satisfies React Compiler purity guarantees cleanly.
