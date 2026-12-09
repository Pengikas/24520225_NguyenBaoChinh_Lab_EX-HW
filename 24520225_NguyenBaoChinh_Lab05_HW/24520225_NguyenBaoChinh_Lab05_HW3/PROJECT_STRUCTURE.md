# Project Structure & Architecture — Homework 3: Multi-Room Real-Time Chat & Production Deploy

This document describes the architecture, directory tree, schemas, API contracts, and real-time data flow of **Homework 3: Multi-Room Real-Time Chat & Production Deploy** (`24520225_NguyenBaoChinh_Lab05_HW3` — UIT // S3T Lab 5 Final Capstone, aligned with **Code Contract Part 2, Slide 32**).

Companion documents:
- [`project-rules.md`](./project-rules.md)
- [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md)
- [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md)
- [`README.md`](./README.md)

---

## 1. Project Overview & Upgrade from Lab 05 EX2

| Dimension | `Lab05_EX2` Baseline | `Lab05_HW3` Implementation |
| :--- | :--- | :--- |
| **Dual Rooms** | `himass-audit`, `tanvuu-audit`, `general` | Two fixed rooms in `ALLOWED_ROOMS`: `community-appeal-hub` (*Community Appeal Hub — #JusticeForHimassTanVuu*) and `hen-ho-nhung-khong-yeu` (*Hen Ho Nhung Khong Yeu — Khiem & Huong Giang*). |
| **Firebase Auth Guard** | `verifyFirebaseToken` used `applicationDefault()` | `verifyFirebaseToken` in `server/src/middleware/verifyFirebaseToken.js` uses `admin.credential.cert({ projectId, clientEmail, privateKey })` with `.replace(/\\n/g, '\n')`, returning **HTTP 401** for missing/empty/invalid tokens, verified via `supertest` + `node:test`. |
| **Scoped Change Streams** | `Message.watch([{ $match: { operationType: 'insert' } }])` | `startScopedChangeStream()` in `server/src/realtime/changeStream.js` filters `operationType: 'insert'` and `'fullDocument.roomId': { $in: ALLOWED_ROOMS }`, broadcasting `'new-message'` to `room-${doc.roomId}`, with a safe local fallback when MongoDB lacks a Replica Set. |
| **Zero WebSocket Leak** | Instantiated `new Pusher(...)` inside `useEffect` | `getSharedPusherClient()` module-level singleton in `client/src/hooks/usePusherRoom.js`, `useRef` for the latest callback, and `useEffect` depending strictly on `[roomId]` with `channel.unbind` + `client.unsubscribe` cleanup. |
| **Adaptive Drawer & WCAG 2.2 AA** | Flat button row, no `@container`, missing `<label htmlFor>` | Places `container-type: inline-size; container-name: chat-shell;` on `#root` so `.chat-shell` validly adapts at `@container chat-shell (max-width: 600px)`, toggle button `☰ Rooms` exposes `aria-controls="rooms-drawer"` and `aria-expanded`, touch targets are `>= 44×44px`, bubble contrast is `13.9:1` / `5.9:1`, `:focus-visible` outlines are preserved, and `<label htmlFor="chat-message-input" className="sr-only">` is attached. |
| **Secret Hygiene** | `.env.example` omitted Pusher/Firebase variables | `.gitignore` blocks `.env`, `server/.env`, `client/.env`, `*serviceAccount*.json`, `node_modules/`, and `dist/`; complete zero-secret `server/.env.example` and `client/.env.example` templates are provided. |

---

## 2. Technology Stack & Declared Versions (`package.json`)

| Layer | Package / Tool | Declared Version | Architectural Role |
| :--- | :--- | :--- | :--- |
| **Runtime & Module System** | Node.js / ESM | `v24.21.0` (`"type": "module"`) | Runs Express 5 backend and built-in `node --test` runner |
| **Backend Framework** | `express`, `cors`, `dotenv` | `^5.3.0`, `^2.8.6`, `^18.0.10` | HTTP server on port `4000`, `CLIENT_ORIGIN` CORS, `.env` loading |
| **Database & ODM** | `mongoose` (MongoDB Atlas M0+) | `^8.24.13` | `Message` schema, compound index `{ roomId: 1, createdAt: 1 }`, Change Streams |
| **Backend Auth & Real-time** | `firebase-admin`, `pusher` | `^14.6.0`, `^5.3.4` | `verifyIdToken()` verification & scoped `'new-message'` broadcasts |
| **Backend Testing** | `supertest` + `node:test` | `^7.3.2` + Node built-in | Integration tests verifying HTTP `401` (`server/tests/authGuard.test.js`) |
| **Frontend UI & Build** | `react`, `react-dom`, `vite`, `@vitejs/plugin-react` | `^19.0.0`, `^6.0.0`, `^4.3.4` | Dual-room chat SPA and production bundle (`client/dist/`) |
| **Frontend Auth & Real-time** | `firebase`, `pusher-js` | `^11.0.0`, `^8.4.0` | Firebase v10+ Modular Google OAuth & Singleton Pusher client |

---

## 3. Actual Directory Tree (`24520225_NguyenBaoChinh_Lab05_HW3/`)

```text
24520225_NguyenBaoChinh_Lab05_HW3/
├── .gitignore                                # Excludes node_modules/, */node_modules/, dist/, client/dist/, .env, server/.env, client/.env, *serviceAccount*.json
├── AI_FAILURE_AUDIT.md                       # AI hallucination log & verification matrix (15% grade)
├── PROJECT_STRUCTURE.md                      # Architecture, directory tree & API contract (this file)
├── README.md                                 # Local quickstart, deployment guide & Slide 32 reference
├── TASK_DECOMPOSITION.md                     # Work breakdown structure across commits & Slide 32
├── project-rules.md                          # Engineering governance, security rules & verification gates
├── server/
│   ├── .env.example                          # Backend env template (PORT=4000, MONGODB_URI, CLIENT_ORIGIN, PUSHER_*, FIREBASE_*)
│   ├── package.json                          # ESM manifest + scripts: start, dev, test
│   ├── package-lock.json                     # Locked backend dependency tree
│   ├── src/
│   │   ├── index.js                          # Bootstraps connectDB(), startScopedChangeStream(), app.listen(PORT)
│   │   ├── app.js                            # Express 5 app factory (cors, express.json, /api/health, /api/v2, error handler)
│   │   ├── config/
│   │   │   ├── db.js                         # Flag-free Mongoose 8 connectDB()
│   │   │   └── pusher.js                     # Server-side getPusher() singleton
│   │   ├── models/
│   │   │   └── Message.js                    # ALLOWED_ROOMS + messageSchema + index { roomId: 1, createdAt: 1 }
│   │   ├── middleware/
│   │   │   └── verifyFirebaseToken.js        # Firebase Admin cert() (.replace(/\\n/g, '\n')) + Bearer 401 guard
│   │   ├── realtime/
│   │   │   └── changeStream.js               # startScopedChangeStream() filtering inserts for ALLOWED_ROOMS -> room-${doc.roomId}
│   │   └── routes/
│   │       └── rooms.js                      # GET /rooms, GET /rooms/:roomId/messages, POST /rooms/:roomId/messages
│   └── tests/
│       └── authGuard.test.js                 # Supertest suite verifying HTTP 401 on missing/invalid Bearer tokens
└── client/
    ├── .env.example                          # Frontend env template (VITE_API_BASE_URL, VITE_PUSHER_*, VITE_FIREBASE_*)
    ├── index.html                            # Accessible HTML shell with meta description & page title
    ├── package.json                          # React 19, Vite 6, Firebase v11, pusher-js
    ├── package-lock.json                     # Locked frontend dependency tree
    ├── vite.config.js                        # Vite + @vitejs/plugin-react configuration
    └── src/
        ├── main.jsx                          # React 19 createRoot + StrictMode entrypoint
        ├── index.css                         # #root container-name: chat-shell, @container (max-width: 600px), >=44px targets, WCAG contrast
        ├── App.jsx                           # Dual-room UI, AbortController fetch, Bearer POST, Adaptive Drawer ARIA
        ├── lib/
        │   └── firebase.js                   # Firebase v10+ Modular Google OAuth (initializeApp, getAuth, signInWithPopup)
        └── hooks/
            └── usePusherRoom.js              # getSharedPusherClient() singleton + useRef + unbind/unsubscribe cleanup
```

---

## 4. API Contract & Real-Time Flow (`server/` & `client/`)

| Endpoint | Middleware | Response |
| :--- | :--- | :--- |
| `GET /api/health` | — | `200` `{ status: 'ok', service: 'hw3-multi-room-chat-api' }` |
| `GET /api/v2/rooms` | — | `200` `{ rooms: [...] }` (`community-appeal-hub`, `hen-ho-nhung-khong-yeu`) |
| `GET /api/v2/rooms/:roomId/messages` | `ALLOWED_ROOMS` check | `200` `{ roomId, count, messages }` (or `404` for unknown `roomId`) |
| `POST /api/v2/rooms/:roomId/messages` | `verifyFirebaseToken` | `201` `{ message: created }`; `401` on missing/invalid Bearer token; `400` on empty/oversized text; `404` on unknown `roomId` |

```mermaid
sequenceDiagram
    participant User as User
    participant UI as React App.jsx and usePusherRoom
    participant Auth as Firebase Auth
    participant API as Express 5 API
    participant DB as MongoDB Atlas Change Stream
    participant Pusher as Pusher Channels

    User->>UI: Sign in with Google via signInWithPopup
    UI->>Auth: Request Firebase ID Token
    User->>UI: Select room and send message
    UI->>API: POST /api/v2/rooms/roomId/messages with Bearer idToken
    API->>Auth: verifyFirebaseToken via Admin SDK
    alt Missing or invalid token
        API-->>UI: HTTP 401 Unauthorized
    else Valid token
        API->>DB: Message.create document
        API-->>UI: HTTP 201 Created
        DB-->>API: Change Stream insert scoped to ALLOWED_ROOMS
        API->>Pusher: trigger room-roomId new-message
        Pusher-->>UI: Deliver event over single shared WebSocket
    end
```
