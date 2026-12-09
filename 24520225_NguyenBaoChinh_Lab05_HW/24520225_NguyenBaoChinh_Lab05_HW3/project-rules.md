# Project Governance & Workflow Rules (`project-rules.md`)

> **MANDATORY ENGINEERING CONTRACT — LAB 05 HOMEWORK 3 (`24520225_NguyenBaoChinh_Lab05_HW3`)**
> This document defines the architectural invariants, secret-hygiene rules, testing gates, and Code Contract standards (Part 2, Slide 32) for **Homework 3: Multi-Room Real-Time Chat & Production Deploy**.

---

## Rule 1 — Zero Hardcoded Secrets & Git Hygiene (`-20 pts` Penalty Guard)
- The root `.gitignore` **must** exclude `node_modules/`, `*/node_modules/`, `dist/`, `client/dist/`, `.env`, `server/.env`, `client/.env`, `*serviceAccount*.json`, `.DS_Store`, and `*.log`.
- Maintain `server/.env.example` and `client/.env.example` with variable names and placeholder examples only—never commit real credentials or Firebase Admin JSON key files.
- Never rewrite pushed Git history (`git push --force`, `git reset --hard`).

## Rule 2 — Express 5 Bearer Guard (`verifyFirebaseToken` → HTTP `401`)
- `server/src/middleware/verifyFirebaseToken.js` must read `Authorization: Bearer <idToken>` and validate tokens via `admin.auth(app).verifyIdToken(token)`.
- Normalize cloud environment private keys using `process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')`.
- Missing headers, empty Bearer tokens, unconfigured server credentials, or invalid/expired tokens must immediately return **HTTP `401`**.
- Never allow unauthenticated writes to `POST /api/v2/rooms/:roomId/messages`.

## Rule 3 — Scoped MongoDB Change Stream (`server/src/realtime/changeStream.js`)
- Only allow the two canonical rooms in `ALLOWED_ROOMS`: `community-appeal-hub` and `hen-ho-nhung-khong-yeu`.
- The Change Stream pipeline must watch only `operationType: 'insert'` with `'fullDocument.roomId': { $in: ALLOWED_ROOMS }` and emit `'new-message'` on channel `room-${doc.roomId}`.
- Attach `stream.on('error')` so standalone local MongoDB instances without a Replica Set do not crash; the direct Pusher fallback in `routes/rooms.js` only executes when `!isChangeStreamActive()`.

## Rule 4 — Firebase v10+ Modular Auth (No `firebase/compat`)
- `client/src/lib/firebase.js` must exclusively use modular imports (`initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`, `signOut`).
- Attach `Authorization: Bearer ${idToken}` (from `await user.getIdToken()`) on every message submission request.

## Rule 5 — Leak-Free Singleton Pusher Hook (`client/src/hooks/usePusherRoom.js`)
- Instantiate **exactly one `sharedPusherClient`** at module scope via `getSharedPusherClient()`.
- Never instantiate `new Pusher(...)` inside a React component or inside an unguarded `useEffect`.
- Store the `onMessage` callback in `useRef` so `useEffect` depends strictly on `[roomId]`; cleanup must call `channel.unbind('new-message', handler)` and `client.unsubscribe(channelName)`.
- Maintain **exactly 1 WebSocket (`WS`)** connection in Chrome DevTools across 20+ messages and room switches.

## Rule 6 — Adaptive `@container` Drawer (`600px`) & WCAG 2.2 AA
- Declare `container-type: inline-size; container-name: chat-shell;` on `#root` (the parent of `.chat-shell`) so `@container chat-shell (max-width: 600px)` cleanly switches `.chat-shell` to `1fr` and activates the overlay drawer.
- The drawer toggle button (`☰ Rooms`) must expose `aria-controls="rooms-drawer"`, `aria-expanded={drawerOpen}`, and `aria-label="Toggle rooms navigation"`.
- Enforce `min-height: 44px` (`min-width: 44px` on buttons), `>= 4.5:1` bubble contrast (`13.9:1` incoming, `5.9:1` outgoing), visible `:focus-visible` outlines, and `<label htmlFor="chat-message-input" className="sr-only">`.
- Target Lighthouse Accessibility score: **`>= 95`**.

## Rule 7 — Atomic Commits & Verification Gates
- Keep milestones isolated in clean atomic commits (`init`, `feat(backend)`, `feat(frontend)`, `docs`).
- Before submission, `npm --prefix server test` and `npm --prefix client run build` must pass cleanly, `git status` must be clean, and live deployment URLs must be recorded in `README.md`.
