# Cấu trúc Dự án — Homework 3: Multi-Room Real-Time Chat & Production Deploy

Tài liệu mô tả kiến trúc, cây thư mục thực tế, schema, API contract và luồng dữ liệu của ứng dụng **Homework 3: Multi-Room Real-Time Chat & Production Deploy** (`24520225_NguyenBaoChinh_Lab05_HW3` — UIT // S3T Lab 5 Final Capstone, đối chiếu **Code Contract Part 2, Slide 32**).

Tài liệu đi kèm:
- [`project-rules.md`](./project-rules.md)
- [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
- [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)
- [`README.md`](./README.md)

---

## 1. Tổng quan Dự án & Nâng cấp từ Lab 05 EX2

| Hạng mục | Baseline `Lab05_EX2` | Triển khai thực tế ở `Lab05_HW3` |
| :--- | :--- | :--- |
| **Dual Rooms** | `himass-audit`, `tanvuu-audit`, `general` | Cố định 2 phòng trong `ALLOWED_ROOMS`: `community-appeal-hub` (*Community Appeal Hub — #JusticeForHimassTanVuu*) và `hen-ho-nhung-khong-yeu` (*Hen Ho Nhung Khong Yeu — Khiem & Huong Giang*). |
| **Firebase Auth Guard** | `verifyFirebaseToken` dùng `applicationDefault()` | `verifyFirebaseToken` tại `server/src/middleware/verifyFirebaseToken.js` dùng `admin.credential.cert({ projectId, clientEmail, privateKey })` với `.replace(/\\n/g, '\n')`, trả **HTTP 401** cho mọi token thiếu/rỗng/sai, được kiểm thử tự động bằng `supertest` + `node:test`. |
| **Scoped Change Streams** | `Message.watch([{ $match: { operationType: 'insert' } }])` | `startScopedChangeStream()` trong `server/src/realtime/changeStream.js` lọc `operationType: 'insert'` và `'fullDocument.roomId': { $in: ALLOWED_ROOMS }`, phát sự kiện `'new-message'` tới kênh `room-${doc.roomId}`, kèm fallback an toàn khi local MongoDB chưa bật Replica Set. |
| **Zero WebSocket Leak** | Khởi tạo `new Pusher(...)` bên trong `useEffect` | `getSharedPusherClient()` singleton ở cấp module trong `client/src/hooks/usePusherRoom.js`, `useRef` giữ callback mới nhất, `useEffect` chỉ phụ thuộc `[roomId]` với cleanup `channel.unbind` + `client.unsubscribe`. |
| **Adaptive Drawer & WCAG 2.2 AA** | Thanh nút ngang, thiếu `@container`, thiếu `<label htmlFor>` | Đặt `container-type: inline-size; container-name: chat-shell;` trên `#root` (để `.chat-shell` query hợp lệ ở `@container chat-shell (max-width: 600px)`), nút `☰ Rooms` có `aria-controls="rooms-drawer"` + `aria-expanded`, touch target `>= 44×44px`, contrast bubble `13.9:1` / `5.9:1`, `:focus-visible`, `<label htmlFor="chat-message-input" className="sr-only">`. |
| **Secret Hygiene** | `.env.example` thiếu biến Pusher/Firebase | `.gitignore` chặn `.env`, `server/.env`, `client/.env`, `*serviceAccount*.json`, `node_modules/`, `dist/`; tách đủ `server/.env.example` & `client/.env.example`. |

---

## 2. Công nghệ & Phiên bản thực tế (`package.json`)

| Tầng | Gói / Công cụ | Phiên bản khai báo | Vai trò |
| :--- | :--- | :--- | :--- |
| **Runtime & Module** | Node.js / ESM | `v24.21.0` (`"type": "module"`) | Chạy Backend Express 5 & `node --test` |
| **Backend API** | `express`, `cors`, `dotenv` | `^5.3.0`, `^2.8.6`, `^18.0.10` | HTTP server cổng `4000`, CORS `CLIENT_ORIGIN`, đọc `.env` |
| **Database & ODM** | `mongoose` (MongoDB Atlas M0+) | `^8.24.13` | `Message` schema, compound index `{ roomId: 1, createdAt: 1 }`, Change Streams |
| **Backend Auth & Realtime** | `firebase-admin`, `pusher` | `^14.6.0`, `^5.3.4` | `verifyIdToken()` & phát sự kiện `'new-message'` theo phòng |
| **Backend Testing** | `supertest` + `node:test` | `^7.3.2` + Node built-in | Integration test kiểm chứng HTTP `401` (`server/tests/authGuard.test.js`) |
| **Frontend UI & Build** | `react`, `react-dom`, `vite`, `@vitejs/plugin-react` | `^19.0.0`, `^6.0.0`, `^4.3.4` | SPA chat 2 phòng, bundle production `client/dist/` |
| **Frontend Auth & Realtime** | `firebase`, `pusher-js` | `^11.0.0`, `^8.4.0` | Firebase v10+ Modular Google OAuth & Singleton Pusher client |

---

## 3. Cây thư mục thực tế (`24520225_NguyenBaoChinh_Lab05_HW3/`)

```text
24520225_NguyenBaoChinh_Lab05_HW3/
├── .gitignore                                # Chặn node_modules/, */node_modules/, dist/, client/dist/, .env, server/.env, client/.env, *serviceAccount*.json
├── AI_FAILURE_AUDIT.md                       # Nhật ký 4 lỗi AI thực tế & ma trận kiểm chứng (15% điểm)
├── PROJECT_STRUCTURE.md                      # Tài liệu kiến trúc & hợp đồng module (file này)
├── README.md                                 # Hướng dẫn chạy local, link deploy & đối chiếu Slide 32
├── TASK_DECOMPOSITION.md                     # Phân rã công việc theo 6 commits & Slide 32
├── project-rules.md                          # Quy tắc kỹ thuật, bảo mật & cổng nghiệm thu
├── server/
│   ├── .env.example                          # Mẫu biến môi trường backend (PORT=4000, MONGODB_URI, CLIENT_ORIGIN, PUSHER_*, FIREBASE_*)
│   ├── package.json                          # ESM manifest + scripts: start, dev, test
│   ├── package-lock.json                     # Lockfile backend
│   ├── src/
│   │   ├── index.js                          # Bootstrap connectDB(), startScopedChangeStream(), app.listen(PORT)
│   │   ├── app.js                            # Express 5 app factory (cors, express.json, /api/health, /api/v2, error handler)
│   │   ├── config/
│   │   │   ├── db.js                         # connectDB() kết nối Mongoose 8 không dùng cờ deprecated
│   │   │   └── pusher.js                     # getPusher() singleton phía server
│   │   ├── models/
│   │   │   └── Message.js                    # ALLOWED_ROOMS + messageSchema + index { roomId: 1, createdAt: 1 }
│   │   ├── middleware/
│   │   │   └── verifyFirebaseToken.js        # Firebase Admin cert() (.replace(/\\n/g, '\n')) + Bearer guard 401
│   │   ├── realtime/
│   │   │   └── changeStream.js               # startScopedChangeStream() lọc insert theo ALLOWED_ROOMS -> room-${doc.roomId}
│   │   └── routes/
│   │       └── rooms.js                      # GET /rooms, GET /rooms/:roomId/messages, POST /rooms/:roomId/messages
│   └── tests/
│       └── authGuard.test.js                 # Supertest kiểm chứng HTTP 401 khi thiếu/sai Bearer token
└── client/
    ├── .env.example                          # Mẫu biến VITE_* (VITE_API_BASE_URL, VITE_PUSHER_*, VITE_FIREBASE_*)
    ├── index.html                            # HTML shell chuẩn WCAG & meta description
    ├── package.json                          # React 19, Vite 6, Firebase v11, pusher-js
    ├── package-lock.json                     # Lockfile frontend
    ├── vite.config.js                        # Cấu hình Vite + @vitejs/plugin-react
    └── src/
        ├── main.jsx                          # createRoot + StrictMode
        ├── index.css                         # #root container-name: chat-shell, @container (max-width: 600px), touch target >=44px, contrast
        ├── App.jsx                           # Dual-room UI, AbortController load, Bearer POST, Adaptive Drawer ARIA
        ├── lib/
        │   └── firebase.js                   # Firebase v10+ Modular Google OAuth (initializeApp, getAuth, signInWithPopup)
        └── hooks/
            └── usePusherRoom.js              # getSharedPusherClient() singleton + useRef + cleanup unbind/unsubscribe
```

---

## 4. API Contract & Luồng Real-Time (`server/` & `client/`)

| Endpoint | Middleware | Phản hồi |
| :--- | :--- | :--- |
| `GET /api/health` | — | `200` `{ status: 'ok', service: 'hw3-multi-room-chat-api' }` |
| `GET /api/v2/rooms` | — | `200` `{ rooms: [...] }` (2 phòng `community-appeal-hub`, `hen-ho-nhung-khong-yeu`) |
| `GET /api/v2/rooms/:roomId/messages` | Validate `ALLOWED_ROOMS` | `200` `{ roomId, count, messages }` (hoặc `404` nếu sai `roomId`) |
| `POST /api/v2/rooms/:roomId/messages` | `verifyFirebaseToken` | `201` `{ message: created }`; `401` nếu thiếu/sai Bearer token; `400` nếu `text` rỗng/quá 1000 ký tự; `404` nếu sai `roomId` |

```mermaid
sequenceDiagram
    participant User as Nguoi dung
    participant UI as React App.jsx + usePusherRoom
    participant Auth as Firebase Auth
    participant API as Express 5 API
    participant DB as MongoDB Atlas Change Stream
    participant Pusher as Pusher Channels

    User->>UI: Dang nhap Google (signInWithPopup)
    UI->>Auth: Lay Firebase ID Token
    User->>UI: Chon phong va gui tin nhan
    UI->>API: POST /api/v2/rooms/roomId/messages + Bearer idToken
    API->>Auth: verifyFirebaseToken (cert + verifyIdToken)
    alt Token thieu hoac khong hop le
        API-->>UI: HTTP 401 Unauthorized
    else Token hop le
        API->>DB: Message.create(...)
        API-->>UI: HTTP 201 Created
        DB-->>API: Change Stream insert (scoped ALLOWED_ROOMS)
        API->>Pusher: trigger room-roomId new-message
        Pusher-->>UI: Push payload qua 1 WS singleton (dedup theo _id)
    end
```
