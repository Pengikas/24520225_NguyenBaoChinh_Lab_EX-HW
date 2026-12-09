# Task Decomposition (WBS) — Homework 3: Multi-Room Real-Time Chat & Production Deploy

Work Breakdown Structure across implementation steps and **atomic local Git commits** in `24520225_NguyenBaoChinh_Lab05_HW3`, aligned with **Code Contract (Part 2, Slide 32)**.

---

## 1. Milestone Dependency Graph

```mermaid
flowchart LR
    C1["Commit 1: init .gitignore and .env.example"] --> C2["Commit 2: Backend Model, Auth Guard and Change Stream"]
    C2 --> C3["Commit 3: Express 5 Routes and HTTP 401 Tests"]
    C3 --> C4["Commit 4: Frontend Modular Auth and Singleton Pusher"]
    C4 --> C5["Commit 5: Container Drawer and WCAG 2.2 AA UI"]
    C5 --> C6["Commit 6: AI_FAILURE_AUDIT and Slide 32 README"]
    C6 --> C7["Commit 7: English Translation Across Repo"]
```

---

## 2. Work Breakdown & Verification Status

| Step / Commit | Task ID | Scope | Deliverables | Status |
| :--- | :--- | :--- | :--- | :---: |
| **Step 1 / Commit #1** (`3ce8761`) | **HW3-M1** | Initialize Git `main`, directory tree, `.gitignore`, `server/.env.example`, `client/.env.example`. | `.gitignore`, `server/.env.example`, `client/.env.example` | `[x]` |
| **Step 2 / Commit #2** (`19ca361`) | **HW3-M2** | Install `express@^5`, `mongoose@^8`, `firebase-admin`, `pusher`, `supertest`; create `db.js`, `pusher.js`, `Message.js` (`community-appeal-hub`, `hen-ho-nhung-khong-yeu`), `verifyFirebaseToken.js` (`401` + `\n` fix), `changeStream.js`. | `server/package.json`, `server/src/config/*`, `server/src/models/Message.js`, `server/src/middleware/verifyFirebaseToken.js`, `server/src/realtime/changeStream.js` | `[x]` |
| **Step 3 / Commit #3** (`1ff90fb`) | **HW3-M3** | Implement `routes/rooms.js`, `app.js`, `index.js`, `tests/authGuard.test.js`; verify `npm --prefix server test` (2/2 HTTP `401` pass). | `server/src/routes/rooms.js`, `server/src/app.js`, `server/src/index.js`, `server/tests/authGuard.test.js` | `[x]` |
| **Step 4 / Commit #4** (`dcfd0dd`) | **HW3-M4** | Install React 19 + Vite 6 + `firebase@^11` + `pusher-js`; implement `lib/firebase.js` (modular OAuth) and `hooks/usePusherRoom.js` (singleton WS). | `client/package.json`, `client/index.html`, `client/vite.config.js`, `client/src/main.jsx`, `client/src/lib/firebase.js`, `client/src/hooks/usePusherRoom.js` | `[x]` |
| **Step 5 / Commit #5** (`fc02d62`) | **HW3-M5** | Implement `index.css` (`#root` `container-name: chat-shell`, `@container (max-width: 600px)`, `>=44px`, WCAG contrast, `:focus-visible`) and `App.jsx` (`rooms-drawer`, `aria-expanded`, `<label htmlFor>`), verify `npm --prefix client run build`. | `client/src/index.css`, `client/src/App.jsx` | `[x]` |
| **Step 6 / Commit #6** (`d3c6494`) | **HW3-M6** | Finalize `AI_FAILURE_AUDIT.md`, `README.md` (Code Contract Part 2 Slide 32), and governance docs. | `AI_FAILURE_AUDIT.md`, `README.md`, `PROJECT_STRUCTURE.md`, `project-rules.md`, `TASK_DECOMPOSITION.md` | `[x]` |
| **Step 7 / Commit #7** | **HW3-M7** | Translate all documentation files and code/config comments into clean English while preserving all contracts and verification checks. | All 11 updated files across root, `server/`, and `client/` | `[x]` |
| **Post-Commit Deployment** | **HW3-M8** | Populate local/cloud `.env` keys, verify DevTools WS = `1` (20+ messages), Lighthouse Accessibility `>= 95`, deploy Render + Vercel, register Firebase Authorized Domain, and paste Live URLs into `README.md`. | `server/.env` (untracked), `client/.env` (untracked), Live URLs in `README.md` | `[ ]` |
