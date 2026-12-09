# AI_FAILURE_AUDIT.md — Hallucination & Failure Log (15% Grade)

This document records real AI-generated bugs (hallucinations / anti-patterns) and inherited gaps from the baseline exercise `Lab05_EX2`, along with detection methods, root-cause fixes in `24520225_NguyenBaoChinh_Lab05_HW3`, and the verification matrix.

---

## 1. WebSocket Connection Leak in Pusher React Hook
- **AI Initial Bug:** Instantiated `new Pusher(key, { cluster })` directly inside `useEffect([roomId])` (observed directly in prior exercise `Lab05_EX2/client/src/hooks/useRealtimeRoom.js`), opening a new WebSocket every time the user switched rooms (resulting in multiple open WS connections after switching rooms).
- **Detection:** Chrome DevTools → Network → WS filter showed multiple concurrent `ws-ap1.pusher.com` sockets across room transitions.
- **Root Cause & Fix:** Lifted `Pusher` into a module-level singleton (`getSharedPusherClient()` in `client/src/hooks/usePusherRoom.js`), kept callback synchronization in `useRef`, and performed `channel.unbind('new-message', handler)` + `client.unsubscribe(channelName)` inside `useEffect` cleanup with strict `[roomId]` dependency.
- **Verification Status:** Code implemented & committed (`dcfd0dd`); live DevTools WS count across 20+ messages pending manual verification once `.env` credentials are populated.

## 2. MongoDB Change Stream Crash on Standalone Local Instance
- **AI Initial Bug:** Called `Message.watch()` unconditionally without handling standalone MongoDB errors (`MongoServerError: The $changeStream stage is only supported on replica sets`).
- **Detection:** Server crashed immediately during local smoke testing against standalone `mongod` without Replica Set enabled.
- **Root Cause & Fix:** Added scoped `$match` pipeline for `ALLOWED_ROOMS` (`community-appeal-hub`, `hen-ho-nhung-khong-yeu`) in `server/src/realtime/changeStream.js`, attached `stream.on('error')` with `changeStreamActive` state tracking, added local fallback trigger in `server/src/routes/rooms.js` when `!isChangeStreamActive()`, and targeted **MongoDB Atlas M0** (native Replica Set) for production.

## 3. Express 5 + Firebase Admin Private Key Newline Escaping
- **AI Initial Bug:** Passed `process.env.FIREBASE_PRIVATE_KEY` directly into `admin.credential.cert()` (or relied on `applicationDefault()` as in `Lab05_EX2`), failing on Render/Railway where `\n` is stored literally as two characters.
- **Detection:** `verifyFirebaseToken` rejected valid tokens with `Invalid PEM formatted message` or failed to initialize Firebase Admin.
- **Root Cause & Fix:** Normalized key via `process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')` in `server/src/middleware/verifyFirebaseToken.js` and verified missing/invalid Bearer tokens consistently return **HTTP 401** (`server/tests/authGuard.test.js`: 2/2 passing).

## 4. CSS `@container` Query Missing `container-type` & Self-Query Pitfall
- **AI Initial Bug:** Wrote `@container (max-width: 600px)` without declaring `container-type: inline-size` on an ancestor container, OR placed `container-type: inline-size` directly on `.chat-shell` while querying `.chat-shell` inside `@container chat-shell (max-width: 600px)`. Per CSS Containment Level 3, a container **cannot query itself**, so `.chat-shell { grid-template-columns: 1fr; }` inside `@container chat-shell` would never activate.
- **Detection:** DevTools Responsive Mode at 500px kept the 2-column desktop layout instead of switching `.chat-shell` to `1fr` and revealing the Adaptive Drawer.
- **Root Cause & Fix:** Moved `container-type: inline-size; container-name: chat-shell;` onto the parent `#root` element in `client/src/index.css` so `.chat-shell` (descendant of `#root`) validly switches to `1fr` at `<= 600px`, paired with semantic `aria-controls="rooms-drawer"` and `aria-expanded={drawerOpen}` on the toggle button in `client/src/App.jsx`.

---

## 5. Verification Matrix (Observed vs. Pending Live Checks)

| Check | Command / Tool | Expected Result | Observed Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **HTTP 401 Auth Guard Tests** | `npm --prefix server test` | 2/2 tests pass (`401` on missing & invalid Bearer token) | `tests 2, suites 1, pass 2, fail 0` (`node --test tests/*.test.js`) | **PASS** |
| **Client Production Build** | `npm --prefix client run build` | Clean `client/dist/` bundle, exit `0` | `vite v6.4.6`: 46 modules transformed; `dist/index.html` (`0.55 kB`), `dist/assets/index-BR8ARikZ.css` (`2.90 kB`), `dist/assets/index-4cnVj-0c.js` (`450.56 kB`) | **PASS** |
| **Secret Hygiene (`.gitignore`)** | `git status` & `git ls-files` | Zero `.env` or `*serviceAccount*.json` files tracked | Verified clean; `.gitignore` ignores `.env`, `server/.env`, `client/.env`, `*serviceAccount*.json` | **PASS** |
| **DevTools WS Leak Check** | Chrome DevTools → Network → WS (20+ messages & room switch) | Exact **1 WebSocket** connection | _Pending — run after adding `server/.env` & `client/.env`_ | **Pending** |
| **Lighthouse Accessibility** | Chrome DevTools → Lighthouse → Accessibility (Desktop & Mobile) | Score **`>= 95`** | _Pending — run against local preview or live deploy_ | **Pending** |
| **Production Live Deploy** | Render + Vercel + Firebase Authorized Domains (2 tabs, both rooms) | Google OAuth + real-time sync in both rooms | _Pending — deploy & paste live URLs in `README.md`_ | **Pending** |
