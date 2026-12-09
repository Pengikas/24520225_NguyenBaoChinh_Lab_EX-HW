# Quy tắc Kỹ thuật & Quản trị Dự án (`project-rules.md`)

> **BỘ QUY TẮC BẮT BUỘC — LAB 05 HOMEWORK 3 (`24520225_NguyenBaoChinh_Lab05_HW3`)**
> Tài liệu khóa các chuẩn kiến trúc, bảo mật secret, kiểm thử và nghiệm thu cho **Homework 3: Multi-Room Real-Time Chat & Production Deploy** (Code Contract Part 2, Slide 32).

---

## Rule 1 — Zero Hardcoded Secrets & Vệ sinh Git (Tránh `-20 pts`)
- `.gitignore` tại root **bắt buộc** chặn: `node_modules/`, `*/node_modules/`, `dist/`, `client/dist/`, `.env`, `server/.env`, `client/.env`, `*serviceAccount*.json`, `.DS_Store`, `*.log`.
- Duy trì `server/.env.example` và `client/.env.example` chỉ chứa tên biến mẫu. Không bao giờ commit file `.env` hay JSON credential của Firebase Admin.
- Không sửa lịch sử Git đã push (`git push --force`, `git reset --hard`).

## Rule 2 — Express 5 Bearer Guard (`verifyFirebaseToken` → HTTP `401`)
- `server/src/middleware/verifyFirebaseToken.js` đọc header `Authorization: Bearer <idToken>` và xác thực qua `admin.auth(app).verifyIdToken(token)`.
- Chuẩn hóa khóa bí mật trên môi trường cloud bằng `process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')`.
- Khi thiếu header, token rỗng, thiếu cấu hình Firebase Admin hoặc token không hợp lệ → trả ngay **HTTP `401`**.
- Cấm mở `POST /api/v2/rooms/:roomId/messages` mà không đi qua `verifyFirebaseToken`.

## Rule 3 — Scoped MongoDB Change Stream (`server/src/realtime/changeStream.js`)
- Chỉ chấp nhận 2 phòng hợp lệ trong `ALLOWED_ROOMS`: `community-appeal-hub` và `hen-ho-nhung-khong-yeu`.
- Pipeline Change Stream chỉ lắng nghe `operationType: 'insert'` với `'fullDocument.roomId': { $in: ALLOWED_ROOMS }` và phát sự kiện `'new-message'` lên kênh `room-${doc.roomId}`.
- Bắt buộc xử lý `stream.on('error')` để không làm crash server nếu MongoDB local chưa bật Replica Set; fallback trigger trong `routes/rooms.js` chỉ chạy khi `!isChangeStreamActive()`.

## Rule 4 — Firebase v10+ Modular Auth (Cấm `firebase/compat`)
- `client/src/lib/firebase.js` chỉ dùng API modular (`initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`, `signOut`).
- Mọi request ghi tin nhắn phải lấy ID token qua `await user.getIdToken()` và gắn vào `Authorization: Bearer ${idToken}`.

## Rule 5 — Leak-Free Singleton Pusher Hook (`client/src/hooks/usePusherRoom.js`)
- Khởi tạo **duy nhất 1 instance `sharedPusherClient`** qua `getSharedPusherClient()` ở cấp module.
- Cấm tạo `new Pusher(...)` trong React component hoặc trực tiếp bên trong `useEffect` không tái sử dụng singleton.
- Dùng `useRef` cho callback `onMessage` để `useEffect` chỉ phụ thuộc `[roomId]`; cleanup phải gọi `channel.unbind('new-message', handler)` và `client.unsubscribe(channelName)`.
- Đảm bảo **đúng 1 kết nối WebSocket (`WS`)** trong Chrome DevTools qua 20+ tin nhắn và đổi phòng liên tục.

## Rule 6 — Adaptive `@container` Drawer (`600px`) & WCAG 2.2 AA
- Đặt `container-type: inline-size; container-name: chat-shell;` trên `#root` (cha của `.chat-shell`) để `@container chat-shell (max-width: 600px)` chuyển `.chat-shell` thành `1fr` và kích hoạt Drawer mượt mà.
- Nút toggle Drawer (`☰ Rooms`) phải có `aria-controls="rooms-drawer"`, `aria-expanded={drawerOpen}`, `aria-label="Toggle rooms navigation"`.
- Mọi nút và ô nhập phải có `min-height: 44px` (nút `min-width: 44px`), độ tương phản text/nền `>= 4.5:1` (`--bubble-in` 13.9:1, `--bubble-out` 5.9:1), giữ `:focus-visible`, và gắn `<label htmlFor="chat-message-input" className="sr-only">`.
- Điểm Lighthouse Accessibility mục tiêu: **`>= 95`**.

## Rule 7 — Atomic Commits & Verification Gates
- Duy trì đúng 6 commit tách bạch theo từng milestone (`init`, `feat(backend)` core, `feat(backend)` routes+401 test, `feat(frontend)` auth+Pusher, `feat(frontend)` `@container`+WCAG UI, `docs` audit+README).
- Trước khi chốt nộp bài, `npm --prefix server test` và `npm --prefix client run build` phải pass 100%, `git status` sạch và link production được cập nhật vào `README.md`.
