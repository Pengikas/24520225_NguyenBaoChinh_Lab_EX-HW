# Kiểm toán Lỗi AI & Phòng ngừa Lỗ hổng (`AI_FAILURE_AUDIT.md`) — Homework 3 (15% điểm)

Tài liệu kiểm toán các lỗi AI thường sinh ra (hallucination, anti-pattern, lỗi cấu hình deploy/bảo mật) trong quá trình xây dựng **Homework 3: Multi-Room Real-Time Chat & Production Deploy** (`24520225_NguyenBaoChinh_Lab05_HW3`).

Tài liệu liên quan:
- [`PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md)
- [`project-rules.md`](./project-rules.md)
- [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)

---

## 1. Phạm vi & Phương pháp Kiểm toán

Kiểm toán này kết hợp hai nguồn dữ liệu thực tế:
1. **Rà soát trực tiếp mã nguồn nền tảng đã làm ở `Lab05/Exercise/24520225_NguyenBaoChinh_Lab05_EX2`**: ghi nhận chính xác những lỗi/khoảng trống có thật trong `EX2` cần phải xử lý triệt để khi nâng cấp sang `HW3`.
2. **Các bẫy AI điển hình của Homework 3 (Bước 0–5)**: ghi nhận rõ **Lỗi AI gây ra**, **Cách phát hiện**, và **Cách sửa & Bằng chứng đã fix** (bao gồm slot điền bằng chứng thực thi khi bạn hoàn thành từng Bước 1–5).

---

## 2. Bảng Tóm tắt Các Lỗi AI & Lỗ hổng Kế thừa

| ID | Mức độ | Tên lỗi / Rủi ro | Nguồn phát hiện | File mục tiêu ở HW3 | Trạng thái khắc phục |
| :--- | :---: | :--- | :--- | :--- | :---: |
| **HW3-AF01** | **Critical** | Rò rỉ WebSocket do khởi tạo `new Pusher()` trong `useEffect` / component | **Quan sát trực tiếp ở `EX2`** (`useRealtimeRoom.js#L8-L21`) | `client/src/lib/pusher.js`, `client/src/hooks/usePusherRoom.js` | Chờ triển khai HW3 |
| **HW3-AF02** | **Critical** | Thiếu `verifyFirebaseToken` trên `GET` route → lộ lịch sử tin nhắn không cần auth | **Quan sát trực tiếp ở `EX2`** (`routes/messages.js#L8`) | `server/middleware/auth.js`, `server/index.js` | Chờ triển khai HW3 |
| **HW3-AF03** | **High** | AI sinh cú pháp Firebase v8 `compat` thay vì v10+ Modular SDK | Rủi ro AI phổ biến | `client/src/firebase.js` | Chờ triển khai HW3 |
| **HW3-AF04** | **High** | Gọi `pusher.trigger()` trong `POST` route song song với Change Stream hoặc quên scope phòng | Rủi ro AI phổ biến | `server/index.js` | Chờ triển khai HW3 |
| **HW3-AF05** | **High** | Dùng `@media` thay `@container`, thiếu `aria-expanded`/`aria-controls`, vi phạm WCAG 2.2 AA | **Quan sát trực tiếp ở `EX2`** (`RealtimeChatRoom.jsx` & `.css`) | `client/src/App.jsx`, `RoomDrawer.jsx`, `ChatRoom.jsx`, `index.css` | Chờ triển khai HW3 |
| **HW3-AF06** | **Critical** | `FIREBASE_PRIVATE_KEY` lỗi ký tự `\n` hoặc dùng `applicationDefault()` khi deploy cloud | **Quan sát một phần ở `EX2`** (`verifyFirebaseToken.js#L10-L12`) | `server/middleware/auth.js` | Chờ triển khai HW3 |
| **HW3-AF07** | **Critical** | Lộ `.env` / `serviceAccountKey.json` lên Git hoặc thiếu `.env.example` (-20 điểm) | **Quan sát một phần ở `EX2`** (`EX2/.env.example`) | `.gitignore`, `server/.env.example`, `client/.env.example` | Chờ triển khai HW3 |
| **HW3-AF08** | **Medium** | Lỗi CORS `CLIENT_ORIGIN` hoặc `auth/unauthorized-domain` trên bản deploy live | Rủi ro deploy Production | `server/index.js` & Firebase Console | Chờ triển khai HW3 |

---

## 3. Phân tích Chi tiết Từng Lỗi (Before / Detection / After / Evidence)

### `HW3-AF01` [Critical] — Rò rỉ kết nối WebSocket do khởi tạo `new Pusher()` trong `useEffect`

- **Lỗi AI gây ra (đã quan sát trực tiếp trong `EX2/client/src/hooks/useRealtimeRoom.js#L8-L21`)**:
  AI thường đặt `new Pusher(...)` trực tiếp bên trong component hoặc trong `useEffect(..., [roomId])` (hoặc tệ hơn là phụ thuộc `[roomId, messages]`). Trong code `EX2` trước đây, mỗi lần `roomId` thay đổi, `useEffect` lại tạo một `new Pusher(...)` mới rồi mới `disconnect()` client cũ:
  ```js
  // BEFORE (trích từ EX2/client/src/hooks/useRealtimeRoom.js)
  useEffect(() => {
    const client = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER
    });
    const channel = client.subscribe(`room-${roomId}`);
    channel.bind('chat-message', (data) => onMessageRef.current(data));
    return () => {
      channel.unbind_all();
      client.unsubscribe(`room-${roomId}`);
      client.disconnect();
    };
  }, [roomId]);
  ```
  Cách này tạo lại kết nối WebSocket liên tục khi chuyển phòng (hoặc nhân bản vô số WS nếu quên cleanup / đưa `onMessage` vào dependency array).

- **Cách phát hiện**:
  Mở **Chrome DevTools → tab Network → lọc `WS`**, thực hiện gửi 20+ tin nhắn liên tiếp và bấm chuyển qua lại giữa 2 phòng `appeal-hub` và `hen-ho-nhung-khong-yeu`. Nếu xuất hiện nhiều hơn **1** kết nối WebSocket → bị lỗi WS leak.

- **Cách sửa & Chuẩn HW3**:
  Tách `pusherClient` thành **Singleton duy nhất ở cấp module** trong `client/src/lib/pusher.js`, và để `usePusherRoom(roomId, onNewMessage)` chỉ quản lý `subscribe`/`unsubscribe` channel kết hợp `useRef` cho callback:
  ```js
  // AFTER — client/src/lib/pusher.js
  import Pusher from 'pusher-js';
  export const pusherClient = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
    cluster: import.meta.env.VITE_PUSHER_CLUSTER,
  });

  // AFTER — client/src/hooks/usePusherRoom.js
  export function usePusherRoom(roomId, onNewMessage) {
    const handlerRef = useRef(onNewMessage);
    handlerRef.current = onNewMessage;

    useEffect(() => {
      if (!roomId) return undefined;
      const channelName = `room-${roomId}`;
      const channel = pusherClient.subscribe(channelName);
      const listener = (msg) => handlerRef.current?.(msg);
      channel.bind('new-message', listener);

      return () => {
        channel.unbind('new-message', listener);
        pusherClient.unsubscribe(channelName);
      };
    }, [roomId]);
  }
  ```

- **Bằng chứng đã fix (cập nhật sau Bước 2)**:
  - Commit: `_Chưa ghi nhận — điền mã commit sau Bước 2_`
  - Kết quả DevTools WS: `_Chưa kiểm tra — xác nhận số lượng kết nối WS = 1 sau 20+ tin nhắn & đổi phòng_`

---

### `HW3-AF02` [Critical] — Thiếu `verifyFirebaseToken` trên route `GET` (lộ dữ liệu không cần auth)

- **Lỗi AI gây ra (đã quan sát trực tiếp trong `EX2/server/routes/messages.js#L8`)**:
  Khi tạo API chat, AI thường chỉ gắn `verifyFirebaseToken` cho route `POST` mà bỏ quên route `GET`:
  ```js
  // BEFORE (trích từ EX2/server/routes/messages.js)
  router.get('/api/v2/rooms/:roomId/messages', async (req, res, next) => { ... });
  router.post('/api/v2/rooms/:roomId/messages', verifyFirebaseToken, async (req, res, next) => { ... });
  ```
  Điều này khiến bất kỳ ai không đăng nhập vẫn đọc được toàn bộ tin nhắn phòng bằng `GET`.

- **Cách phát hiện**:
  Chạy `curl -i http://localhost:5000/api/messages/appeal-hub` không kèm header `Authorization`. Nếu server trả `HTTP 200` thay vì `HTTP 401` → route `GET` đang bị hở.

- **Cách sửa & Chuẩn HW3**:
  Gắn `verifyFirebaseToken` cho **tất cả các route chat** (`GET /api/messages/:roomId` và `POST /api/messages`), trả ngay `res.status(401).json({ error: 'Unauthorized' })` khi thiếu header `Bearer <idToken>` hoặc `verifyIdToken()` thất bại:
  ```js
  // AFTER — server/index.js
  app.get('/api/messages/:roomId', verifyFirebaseToken, getMessagesByRoom);
  app.post('/api/messages', verifyFirebaseToken, createMessage);
  ```

- **Bằng chứng đã fix (cập nhật sau Bước 1)**:
  - Commit: `_Chưa ghi nhận — điền mã commit sau Bước 1_`
  - Output test `GET` không token: `_Chưa chạy — dán output HTTP/1.1 401 Unauthorized_`

---

### `HW3-AF03` [High] — AI sinh cú pháp Firebase v8 Compat thay vì v10+ Modular SDK

- **Lỗi AI gây ra**:
  AI đôi khi sinh code theo mẫu cũ Firebase v8/compat (`import firebase from 'firebase/compat/app'; import 'firebase/compat/auth'; firebase.auth().signInWithPopup(...)`), làm tăng bundle size và vi phạm chuẩn Firebase v10+ Modular của HW3.

- **Cách phát hiện**:
  Kiểm tra lệnh `import` trong `client/src/firebase.js` hoặc tìm chuỗi `compat` trong `client/src/`.

- **Cách sửa & Chuẩn HW3**:
  Sử dụng 100% cú pháp **modular** (như đã áp dụng đúng trong `EX2/client/src/lib/firebase.js`) và lấy ID token qua `await auth.currentUser.getIdToken()`:
  ```js
  // AFTER — client/src/firebase.js
  import { initializeApp } from 'firebase/app';
  import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
  ```

- **Bằng chứng đã fix (cập nhật sau Bước 2)**:
  - Kết quả kiểm tra không có `firebase/compat` trong `client/src/`: `_Chưa chạy_`

---

### `HW3-AF04` [High] — Gọi `pusher.trigger()` trực tiếp trong route `POST` hoặc quên Scope theo phòng

- **Lỗi AI gây ra**:
  AI thường thêm `pusher.trigger(...)` ngay trong `POST /api/messages` (song song với `Message.watch()`), gây phát trùng 2 sự kiện cho 1 tin nhắn; hoặc bắn chung vào 1 channel cố định (ví dụ `'chat-channel'`) khiến tin nhắn của phòng `appeal-hub` bị bắn nhầm sang `hen-ho-nhung-khong-yeu`.

- **Cách phát hiện**:
  Gửi 1 tin nhắn ở phòng `appeal-hub` và quan sát: (1) bong bóng tin nhắn bị nhân đôi dù server chỉ tạo 1 bản ghi DB, hoặc (2) tab đang mở phòng `hen-ho-nhung-khong-yeu` cũng nhận được tin nhắn của `appeal-hub`.

- **Cách sửa & Chuẩn HW3**:
  - Route `POST /api/messages` chỉ gọi `Message.create(...)`, **không** gọi `pusher.trigger(...)`.
  - Mở **1 Change Stream duy nhất** sau `mongoose.connect()` lọc `operationType: 'insert'` và scope channel đúng theo phòng:
    ```js
    const changeStream = Message.watch([{ $match: { operationType: 'insert' } }]);
    changeStream.on('change', (change) => {
      const msg = change.fullDocument;
      pusher.trigger(`room-${msg.roomId}`, 'new-message', msg);
    });
    ```

- **Bằng chứng đã fix (cập nhật sau Bước 1 & 4)**:
  - Xác nhận cách ly 2 phòng trên 2 tab trình duyệt: `_Chưa chạy_`

---

### `HW3-AF05` [High] — Dùng `@media` thay `@container`, thiếu thuộc tính ARIA cho Drawer & lỗi WCAG 2.2 AA

- **Lỗi AI gây ra (đã quan sát trực tiếp một phần trong `EX2/client/src/components/RealtimeChatRoom.jsx` & `.css`)**:
  1. AI mặc định dùng `@media (max-width: 600px)` thay vì **CSS Container Queries** (`@container chat-app (max-width: 600px)`).
  2. Trong `EX2/client/src/components/RealtimeChatRoom.jsx`: chưa có Adaptive Drawer ở mốc `600px`, chưa có nút toggle mang `aria-expanded`, `aria-controls="room-drawer"`, `aria-label="Toggle rooms drawer"`.
  3. Trong `EX2/client/src/components/RealtimeChatRoom.jsx#L171-L178`: ô `<input className="chat-input">` chỉ có `placeholder` mà thiếu `<label htmlFor="...">` (lỗi Lighthouse Accessibility *"Form elements do not have associated labels"*).
  4. Trong `EX2/client/src/components/RealtimeChatRoom.css#L94-L97`: `.chat-empty` dùng chữ `#64748b` trên nền `#0f172a` (tỷ lệ tương phản khoảng ~4.1:1, không đạt ngưỡng WCAG 2.2 AA `>= 4.5:1`) và thiếu rule `:focus-visible`.

- **Cách phát hiện**:
  Chạy **Chrome DevTools → Lighthouse → Accessibility** (Desktop & Mobile) và inspect CSS rules / DOM attributes.

- **Cách sửa & Chuẩn HW3**:
  - Đặt `container-type: inline-size; container-name: chat-app;` trên khung bao ngoài và dùng `@container chat-app (max-width: 600px)` cho Drawer.
  - Gắn `type="button"`, `aria-expanded={isDrawerOpen}`, `aria-controls="room-drawer"`, `aria-label="Toggle rooms drawer"` lên nút Drawer.
  - Đảm bảo mọi interactive button/control có `min-width: 44px; min-height: 44px;`, dùng `<header>`, `<nav>`, `<main>`, `<label htmlFor="chat-message-input">`, giữ `:focus-visible`, và nâng độ tương phản chữ phụ lên `>= 4.5:1` (ví dụ `#cbd5e1` hoặc `#f8fafc` trên `#0f172a`, `#ffffff` trên `#1d4ed8`).

- **Bằng chứng đã fix (cập nhật sau Bước 3)**:
  - Lighthouse Accessibility Score (Desktop): `_Chưa chạy — mục tiêu >= 95_`
  - Lighthouse Accessibility Score (Mobile): `_Chưa chạy — mục tiêu >= 95_`

---

### `HW3-AF06` [Critical] — Lỗi `FIREBASE_PRIVATE_KEY` chứa `\\n` literal và `applicationDefault()` khi Deploy

- **Lỗi AI gây ra (quan sát trong `EX2/server/middleware/verifyFirebaseToken.js#L10-L12`)**:
  `EX2` dùng `credential: applicationDefault()`, vốn phụ thuộc biến `GOOGLE_APPLICATION_CREDENTIALS` trỏ tới file JSON trên đĩa — không phù hợp khi deploy lên Render/Railway bằng env vars rời và dễ dẫn đến lỗi commit nhầm `serviceAccountKey.json`. Ngoài ra, khi dán `FIREBASE_PRIVATE_KEY` vào dashboard Render/Railway, các ký tự xuống dòng thường bị escape thành `\\n` khiến `firebase-admin` crash với lỗi `Failed to parse private key`.

- **Cách phát hiện**:
  Server crash khi khởi động trên Render/Railway hoặc trả lỗi `Error: Failed to parse private key` / `Could not load the default credentials`.

- **Cách sửa & Chuẩn HW3**:
  Khởi tạo `firebase-admin` từ `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, và xử lý chuỗi private key:
  ```js
  // AFTER — server/middleware/auth.js
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
  ```

- **Bằng chứng đã fix (cập nhật sau Bước 4)**:
  - Log khởi động backend trên Render/Railway: `_Chưa chạy_`

---

### `HW3-AF07` [Critical] — Lộ Secret lên Git hoặc thiếu `.env.example` (-20 điểm)

- **Lỗi AI gây ra (quan sát trong `EX2/.env.example`)**:
  `EX2/.env.example` chỉ liệt kê 3 biến cũ từ Lab 04 (`PORT`, `MONGODB_URI`, `CLIENT_ORIGIN`), thiếu toàn bộ biến `PUSHER_*`, `FIREBASE_*` và thiếu `client/.env.example`. Đồng thời, nếu tạo `.env` hoặc `serviceAccountKey.json` trước khi tạo `.gitignore`, lệnh `git add .` sẽ đẩy secret vào git history (bị trừ **-20 điểm**).

- **Cách phát hiện**:
  Kiểm tra `git status`, `git ls-files`, và `git log --stat -- "*.env*" "*serviceAccountKey*"`.

- **Cách sửa & Chuẩn HW3**:
  - Tạo `.gitignore` ở thư mục gốc ngay ở Bước 0 (chặn `.env`, `.env.local`, `.env.*.local`, `server/serviceAccountKey.json`, `node_modules/`, `dist/`).
  - Tạo đủ `server/.env.example` và `client/.env.example` chỉ chứa tên biến.

- **Bằng chứng đã fix (cập nhật sau Bước 0 & Bước 4)**:
  - Kết quả kiểm tra lịch sử Git sạch secret: `_Chưa chạy_`

---

### `HW3-AF08` [Medium] — Lỗi CORS & `auth/unauthorized-domain` khi lên Production

- **Lỗi AI gây ra**:
  Sau khi deploy Frontend lên Vercel/Netlify, AI thường quên thay `http://localhost:5173` trong `cors({ origin: ... })` bằng biến `CLIENT_ORIGIN` production, hoặc người dùng quên thêm domain Vercel/Netlify vào Firebase Authorized Domains.

- **Cách phát hiện**:
  Trình duyệt báo lỗi CORS policy hoặc popup Google Sign-In báo `Firebase: Error (auth/unauthorized-domain)` trên URL production.

- **Cách sửa & Chuẩn HW3**:
  - Backend đọc `cors({ origin: process.env.CLIENT_ORIGIN })` (khớp đúng URL production, không có dấu `/` cuối).
  - Thêm domain frontend production vào **Firebase Console → Authentication → Settings → Authorized domains**.

- **Bằng chứng đã fix (cập nhật sau Bước 4)**:
  - Live Production URL & kết quả test 2 trình duyệt: `_Chưa chạy_`

---

## 4. Ma trận Xác minh (Cập nhật Thực tế theo Từng Bước)

| Hạng mục kiểm chứng | Lệnh / Công cụ kiểm tra | Kết quả kỳ vọng | Kết quả quan sát được | Trạng thái |
| :--- | :--- | :--- | :--- | :---: |
| **1. Git & Secret Hygiene** | `git status` & `git log --stat` | Không track `.env*`, `serviceAccountKey.json`, `node_modules/`, `dist/` | _Chưa chạy — cập nhật sau Bước 0 & 4_ | **Pending** |
| **2. Backend Auth Guard (`401`)** | `curl -i http://localhost:5000/api/messages/appeal-hub` (không token) | `HTTP/1.1 401 Unauthorized` | _Chưa chạy — cập nhật sau Bước 1_ | **Pending** |
| **3. Zero WebSocket Leak** | Chrome DevTools → Network → WS (20+ tin nhắn & chuyển 2 phòng) | Đúng **1 kết nối WebSocket** duy nhất | _Chưa chạy — cập nhật sau Bước 2_ | **Pending** |
| **4. Responsive `@container` & WCAG 2.2 AA** | DevTools Container Inspector + Lighthouse Accessibility (Desktop & Mobile) | Adaptive Drawer tại `<= 600px`, target `>= 44×44px`, điểm **`>= 95`** | _Chưa chạy — cập nhật sau Bước 3_ | **Pending** |
| **5. Production Live Real-Time** | 2 trình duyệt/tab khác nhau trên URL deploy thật ở cả 2 phòng | Google Sign-In thành công, tin nhắn real-time đúng phòng | _Chưa chạy — cập nhật sau Bước 4_ | **Pending** |
| **6. Code Contract (Part 2, Slide 32)** | Đối chiếu trực tiếp slide bài giảng & tên biến/endpoint | Khớp 100% contract | _Chưa chạy — cập nhật sau Bước 5_ | **Pending** |
