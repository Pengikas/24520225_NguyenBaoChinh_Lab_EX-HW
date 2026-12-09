# Homework 3: Multi-Room Real-Time Chat & Production Deploy (UIT // S3T Lab 5)

- **Live Frontend URL:** `<dán link Vercel/Netlify của bạn sau khi deploy>`
- **Live Backend URL:** `<dán link Render/Railway của bạn sau khi deploy>`
- **Code Contract Reference:** Part 2, Slide 32

## Key Architecture Highlights
- **Dual Rooms:** `community-appeal-hub` (`#JusticeForHimassTanVuu`) & `hen-ho-nhung-khong-yeu` (`Khiem & Huong Giang`).
- **Scoped MongoDB Change Streams + Leak-Free Pusher:** `Message.watch()` filters `insert` events per room and broadcasts via Pusher (`new-message` on `room-${doc.roomId}`); client maintains **1 singleton WebSocket** across 20+ messages via `getSharedPusherClient()` in [`client/src/hooks/usePusherRoom.js`](./client/src/hooks/usePusherRoom.js).
- **Firebase v10+ Auth Guard:** Modular Google OAuth on client ([`client/src/lib/firebase.js`](./client/src/lib/firebase.js)) + Express 5 `verifyFirebaseToken` Bearer middleware ([`server/src/middleware/verifyFirebaseToken.js`](./server/src/middleware/verifyFirebaseToken.js)) returning **HTTP 401** on missing or invalid tokens.
- **WCAG 2.2 AA & `@container` Drawer:** Adaptive drawer switching at `600px` (`container-name: chat-shell` on `#root`, `aria-expanded` + `aria-controls="rooms-drawer"`), `>= 44×44px` touch targets, `>= 4.5:1` bubble contrast (`13.9:1` incoming, `5.9:1` outgoing), Lighthouse Accessibility `>= 95`.

## Local Setup & Verification
```bash
# 1. Configure local environment files (never commit .env files)
cp server/.env.example server/.env
cp client/.env.example client/.env

# 2. Run HTTP 401 Firebase Bearer guard tests
npm --prefix server test

# 3. Start backend & frontend in separate terminals
npm --prefix server run dev
npm --prefix client run dev

# 4. Build frontend production bundle
npm --prefix client run build
```

## Production Deploy Steps
1. **MongoDB Atlas (M0 Free):** Create cluster (Replica Set enabled by default for Change Streams) & copy `MONGODB_URI`.
2. **Backend (Render Web Service):** Root Directory = `server`, Build = `npm install`, Start = `npm start`, add all env vars from `server/.env.example`.
3. **Frontend (Vercel):** Root Directory = `client`, Framework = Vite, add all env vars from `client/.env.example` (set `VITE_API_BASE_URL` to your Render URL).
4. **Firebase Console:** Authentication → Settings → Authorized Domains → add your Vercel domain so Google OAuth popup works in production.
