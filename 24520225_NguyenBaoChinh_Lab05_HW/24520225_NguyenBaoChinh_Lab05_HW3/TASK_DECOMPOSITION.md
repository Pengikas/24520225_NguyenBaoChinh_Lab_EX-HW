# Phân rã Công việc (WBS) — Homework 3: Multi-Room Real-Time Chat & Production Deploy

Tài liệu phân rã công việc theo 6 bước & **6 Atomic Commits** trong `24520225_NguyenBaoChinh_Lab05_HW3`, đối chiếu Code Contract (Part 2, Slide 32).

---

## 1. Sơ đồ Phụ thuộc

```mermaid
flowchart LR
    C1["Commit 1: init .gitignore & .env.example"] --> C2["Commit 2: Backend Model, Auth Guard & Change Stream"]
    C2 --> C3["Commit 3: Express 5 Routes & HTTP 401 Tests"]
    C3 --> C4["Commit 4: Frontend Modular Auth & Singleton Pusher"]
    C4 --> C5["Commit 5: @container 600px Drawer & WCAG 2.2 AA UI"]
    C5 --> C6["Commit 6: AI_FAILURE_AUDIT & Slide 32 README"]
```

---

## 2. Chi tiết Công việc & Trạng thái

| Bước / Commit | Mã | Hạng mục công việc | File đầu ra | Trạng thái |
| :--- | :--- | :--- | :--- | :---: |
| **Bước 1 / Commit #1** (`3ce8761`) | **HW3-M1** | Khởi tạo Git branch `main`, cấu trúc `server/` & `client/`, `.gitignore`, `server/.env.example`, `client/.env.example`. | `.gitignore`, `server/.env.example`, `client/.env.example` | `[x]` |
| **Bước 2 / Commit #2** (`19ca361`) | **HW3-M2** | Cài `express@^5`, `mongoose@^8`, `firebase-admin`, `pusher`, `supertest`; tạo `db.js`, `pusher.js`, `Message.js` (`community-appeal-hub`, `hen-ho-nhung-khong-yeu`), `verifyFirebaseToken.js` (401 + `\n` fix), `changeStream.js`. | `server/package.json`, `server/src/config/*`, `server/src/models/Message.js`, `server/src/middleware/verifyFirebaseToken.js`, `server/src/realtime/changeStream.js` | `[x]` |
| **Bước 3 / Commit #3** (`1ff90fb`) | **HW3-M3** | Viết `routes/rooms.js`, `app.js`, `index.js`, `tests/authGuard.test.js`; chạy `npm --prefix server test` (2/2 pass HTTP 401). | `server/src/routes/rooms.js`, `server/src/app.js`, `server/src/index.js`, `server/tests/authGuard.test.js` | `[x]` |
| **Bước 4 / Commit #4** (`dcfd0dd`) | **HW3-M4** | Cài React 19 + Vite 6 + `firebase@^11` + `pusher-js`; viết `lib/firebase.js` (modular OAuth) và `hooks/usePusherRoom.js` (singleton WS). | `client/package.json`, `client/index.html`, `client/vite.config.js`, `client/src/main.jsx`, `client/src/lib/firebase.js`, `client/src/hooks/usePusherRoom.js` | `[x]` |
| **Bước 5 / Commit #5** (`fc02d62`) | **HW3-M5** | Xây dựng `index.css` (`#root` `container-name: chat-shell`, `@container (max-width: 600px)`, `>=44px`, WCAG contrast, `:focus-visible`) và `App.jsx` (`rooms-drawer`, `aria-expanded`, `<label htmlFor>`), chạy `npm --prefix client run build`. | `client/src/index.css`, `client/src/App.jsx` | `[x]` |
| **Bước 6 / Commit #6** | **HW3-M6** | Hoàn thiện `AI_FAILURE_AUDIT.md`, `README.md` (Code Contract Part 2 Slide 32) và đồng bộ bộ tài liệu quản trị. | `AI_FAILURE_AUDIT.md`, `README.md`, `PROJECT_STRUCTURE.md`, `project-rules.md`, `TASK_DECOMPOSITION.md` | `[x]` |
| **Hậu kỳ (User Deploy)** | **HW3-M7** | Điền `.env` local/cloud, kiểm tra DevTools WS = `1` (20+ tin nhắn), Lighthouse Accessibility `>= 95`, deploy Render + Vercel, thêm Authorized Domain Firebase & cập nhật link vào `README.md`. | `server/.env` (untracked), `client/.env` (untracked), Live URLs trong `README.md` | `[ ]` |
