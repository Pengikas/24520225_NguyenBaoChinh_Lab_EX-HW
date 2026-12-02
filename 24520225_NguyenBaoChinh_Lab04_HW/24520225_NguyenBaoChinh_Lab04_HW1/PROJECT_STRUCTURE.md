# Project Structure & Architecture — Homework 1: Full-Stack Interactive Card-Swipe Deck ("Dating Without Commitment")

## 1. Project Overview

This repository (`24520225_NguyenBaoChinh_Lab04_HW1`) implements **Homework 1: Full-Stack Interactive Card-Swipe Deck — 'Hen Ho Nhung Khong Yeu' ("Dating Without Commitment") Edition** for Lab 04 of Web Application Development (MSIS207 / UIT).

Building directly upon the architectural lessons of Lab 04 Exercises 1.1–1.3 (resilient loading states, React Router v7 declarative routing, and eliminating `useEffect` derived-state anti-patterns), Homework 1 delivers a complete **MERN-style Full-Stack Card-Swipe Application** featuring:
1. **Dual Keyboard & 4-Way Interactive Pointer Gesture Engine**: Smooth drag physics (`translate3d` + `rotate`), directional stamp overlays (`✕ PASS`, `♥ LIKE`, `★ SUPER`, `↺ UNDO`), fly-out exit animations, next-card stack preview, and full keyboard/button parity.
2. **LIFO Undo Stack**: Dedicated client-side stack (`history`) restoring previously swiped cards (even from the empty-deck state via swipe-down, `ArrowDown`/`Backspace`, or the `Undo` button).
3. **Purely Derived Asymmetric Score Calculation**: Real-time metrics (`Score`, `Swiped`, `Remaining`) computed synchronously during render (`LIKE: +10`, `SUPER: +20`, `PASS: -5`) with zero `useEffect` state synchronization.
4. **Full-Stack Persistence Layer**: Express 5 REST API backed by MongoDB and Mongoose 8 `async/await` schemas (`Profile` and `Swipe`) with `.lean()` read queries and strict payload validation.

Companion Homework 1 Governance Documents:
- [`AI_FAILURE_AUDIT.md`](./AI_FAILURE_AUDIT.md) — Technical audit, prevented/resolved AI failure modes, and verification matrix.
- [`TASK_DECOMPOSITION.md`](./TASK_DECOMPOSITION.md) — Strict 4-Stage Contract-First milestone breakdown.
- [`project-rules.md`](./project-rules.md) — Engineering governance, verification gates, and Git safety protocols.

---

## 2. Technology Stack

Inspected directly from [`client/package.json`](./client/package.json) and [`server/package.json`](./server/package.json):

### 2.1. Frontend (`client/`)

| Category | Package | Version | Architectural Role |
| :--- | :--- | :--- | :--- |
| **UI Library** | `react`, `react-dom` | `^19.3.1` | Functional UI rendering, synchronous derived state, pointer/keyboard event handling |
| **Client Router** | `react-router` | `^7.18.7` | Declarative `<BrowserRouter>` / `<Routes>` mounting `<SwipeDeck />` at `/` |
| **Bundler & Dev Server** | `vite`, `@vitejs/plugin-react` | `^8.4.0`, `^6.3.0` | Fast ESM HMR (`http://localhost:5173`) and optimized production builds |
| **Static Linter** | `oxlint` | `^1.94.0` | High-speed React Hooks & React Compiler purity static analysis (`npm run lint`) |

### 2.2. Backend & Database (`server/`)

| Category | Package | Version | Architectural Role |
| :--- | :--- | :--- | :--- |
| **Web Framework** | `express` | `^5.3.0` | REST API server (`http://localhost:4000`) serving `/api/profiles` and `/api/swipe` |
| **ODM / Database** | `mongoose` | `^8.24.11` | MongoDB 8+ connection, schema validation (`Profile`, `Swipe`), and `.lean()` queries |
| **CORS Middleware** | `cors` | `^2.8.6` | Cross-origin policy scoped to `process.env.CLIENT_ORIGIN` (`http://localhost:5173`) |
| **Environment Config** | `dotenv` | `^18.0.10` | Loads `PORT`, `MONGODB_URI`, and `CLIENT_ORIGIN` from `server/.env` |

---

## 3. Actual Directory Tree (`24520225_NguyenBaoChinh_Lab04_HW1`)

Generated from the actual workspace files in `24520225_NguyenBaoChinh_Lab04_HW1/`:

```text
24520225_NguyenBaoChinh_Lab04_HW1/
├── .env.example                         # Environment variable template (PORT, MONGODB_URI, CLIENT_ORIGIN)
├── .gitignore                           # Excludes node_modules/, .env, and dist/
├── AI_FAILURE_AUDIT.md                  # Technical audit, AI failure modes & verification matrix
├── PROJECT_STRUCTURE.md                 # Full-stack architecture, directory tree & API/component catalog
├── TASK_DECOMPOSITION.md                # 4-Stage Contract-First milestone & task roadmap
├── project-rules.md                     # Mandatory engineering governance & verification gates
├── client/                              # React 19 + Vite 8 Frontend SPA
│   ├── .gitignore                       # Client-level ignore rules
│   ├── .oxlintrc.json                   # Oxlint configuration (react/rules-of-hooks, purity checks)
│   ├── README.md                        # Vite + React frontend notes
│   ├── index.html                       # HTML entry ("Dating Without Commitment") mounting #root
│   ├── package-lock.json                # Client npm lockfile
│   ├── package.json                     # Client dependencies & scripts (dev, build, lint, preview)
│   ├── vite.config.js                   # Vite bundler configuration with @vitejs/plugin-react
│   ├── public/                          # Static public assets (favicon.svg, icons.svg)
│   └── src/
│       ├── main.jsx                     # React root entry mounting <App /> inside <StrictMode>
│       ├── App.jsx                      # BrowserRouter shell mapping "/" to <SwipeDeck />
│       ├── App.css                      # Supplemental template styles
│       ├── index.css                    # Deck layout, 4-way card drag/fly-out keyframes & stamp badges
│       ├── hooks/
│       │   └── useSwipeDeck.js          # Custom hook: AbortController GET /api/profiles & POST /api/swipe
│       ├── components/
│       │   └── SwipeDeck.jsx            # Interactive swipe deck, LIFO undo stack & derived score engine
│       └── assets/                      # Static SVG/PNG assets
└── server/                              # Express 5 + Mongoose 8 Backend API
    ├── .env                             # Local runtime environment config (gitignored)
    ├── package-lock.json                # Server npm lockfile
    ├── package.json                     # Server ESM config & dependencies (express, mongoose, cors, dotenv)
    ├── server.js                        # Express app, env guard, CORS, /api/profiles & /api/swipe routes
    ├── seed.js                          # Database seeder inserting 4 sample profiles into MongoDB
    └── models/
        ├── Profile.js                   # Mongoose schema for candidate profiles (name, age, bio, vibe, imageUrl)
        └── Swipe.js                     # Mongoose schema for swipe records (profileId, action enum, timestamps)
```

---

## 4. Full-Stack Architecture & Data Flow

```mermaid
sequenceDiagram
    participant User as User (Pointer / Keyboard)
    participant Deck as SwipeDeck.jsx (Derived State + LIFO)
    participant Hook as useSwipeDeck.js (Fetch Hook)
    participant API as Express 5 API (server.js)
    participant DB as MongoDB (hhnky_db)

    Deck->>Hook: Mount & invoke useSwipeDeck()
    Hook->>API: GET /api/profiles (with AbortController signal)
    API->>DB: Profile.find().lean()
    DB-->>API: Plain JS profile objects (4 seeded profiles)
    API-->>Hook: 200 OK JSON array
    Hook-->>Deck: profiles[], loading=false

    User->>Deck: Drag Right / ArrowRight / Click "♥ Like (+10)"
    Note over Deck: Synchronous render derivation:<br/>push { profile, action: 'LIKE' } to history[]<br/>score += 10, remainingCards shifts, exitingCard animates
    Deck->>Hook: persistSwipe(profile._id, 'LIKE')
    Hook->>API: POST /api/swipe { profileId, action: 'LIKE' }
    API->>DB: Swipe.create({ profileId, action })
    DB-->>API: Saved Swipe document (with timestamps)
    API-->>Hook: 201 Created JSON

    User->>Deck: Drag Down / ArrowDown / Backspace / Click "↺ Undo"
    Note over Deck: Pop last entry from LIFO history[]:<br/>card slides back in, score & remainingCards recalculate synchronously
```

---

## 5. Backend API & Mongoose Schema Reference

### 5.1. Mongoose 8 Models (`server/models/`)

| Model | File | Fields & Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `Profile` | [`server/models/Profile.js`](./server/models/Profile.js) | `name: String (required)`, `age: Number (required)`, `bio: String (required)`, `vibe: String (required)`, `imageUrl: String (required)` | Seeded via [`server/seed.js`](./server/seed.js) with 4 casual-dating profiles (*Alex Morgan*, *Liam Carter*, *Chloe Evans*, *Noah Brooks*). |
| `Swipe` | [`server/models/Swipe.js`](./server/models/Swipe.js) | `profileId: ObjectId (ref: 'Profile', required)`, `action: String (enum: ['LIKE', 'PASS', 'SUPER'], required)` | Configured with `{ timestamps: true }` to audit `createdAt` and `updatedAt`. |

### 5.2. REST Endpoints (`server/server.js`)

| Method | Endpoint | Success Response | Error Response | Implementation Highlights |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/profiles` | `200 OK` — `Profile[]` | `500 Internal Server Error` — `{ error }` | Uses `async/await` + `Profile.find().lean()` to skip Mongoose document hydration overhead. |
| `POST` | `/api/swipe` | `201 Created` — `Swipe` | `400 Bad Request` — `{ error }` | Validates `profileId` and `['LIKE', 'PASS', 'SUPER'].includes(action)` inside `try/catch` before `Swipe.create()`. |

---

## 6. Frontend Component & Hook Responsibilities

| Module | Source File | Responsibilities | State / Derived Data |
| :--- | :--- | :--- | :--- |
| `App` | [`client/src/App.jsx`](./client/src/App.jsx) | Wraps application in React Router v7 `<BrowserRouter>` and mounts `<SwipeDeck />` on `/`. | Stateless |
| `useSwipeDeck` | [`client/src/hooks/useSwipeDeck.js`](./client/src/hooks/useSwipeDeck.js) | Fetches `/api/profiles` on mount with `AbortController` cleanup and exposes `persistSwipe(profileId, action)`. | `profiles`, `loading`, `error` |
| `SwipeDeck` | [`client/src/components/SwipeDeck.jsx`](./client/src/components/SwipeDeck.jsx) | Manages LIFO `history` stack, 4-way pointer drag gestures (`Pass`, `Like`, `Super`, `Undo`), keyboard listeners, stacked card animations, and WCAG controls. | **State**: `history`, `startPos`, `dragOffset`, `exitingCard`, `undoAnimId`, `animSeq`<br/>**Derived (no `useEffect`)**: `swipedIds`, `remainingCards`, `currentCard`, `nextCard`, `score` |

### 6.1. Multi-Modal Interaction Mapping

| Action | Score Delta | Pointer / Touch Gesture | Keyboard Shortcut | Accessible Control Button | Visual Feedback |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **PASS** | `-5` | Swipe / Drag Left (`dx <= -65px`) | `ArrowLeft` | `✕ Pass (-5)` | Rose border glow, `✕ PASS` stamp, left fly-out rotation (`-24deg`) |
| **LIKE** | `+10` | Swipe / Drag Right (`dx >= 65px`) | `ArrowRight` | `♥ Like (+10)` | Emerald border glow, `♥ LIKE` stamp, right fly-out rotation (`+24deg`) |
| **SUPER** | `+20` | Swipe / Drag Up (`dy <= -65px`) | `ArrowUp` | `★ Super (+20)` | Sky-blue border glow, `★ SUPER` stamp, upward fly-out scale (`1.05`) |
| **UNDO** | Reverts last | Swipe / Drag Down (`dy >= 65px`) | `ArrowDown` / `Backspace` | `↺ Undo` | Amber border glow, `↺ UNDO` stamp, top-down card slide-in restoration |

---

## 7. Running & Verifying the Application Locally

1. **Configure Environment**:
   Ensure `server/.env` matches [`.env.example`](./.env.example):
   ```env
   PORT=4000
   MONGODB_URI=mongodb://127.0.0.1:27017/hhnky_db
   CLIENT_ORIGIN=http://localhost:5173
   ```
2. **Start MongoDB & Seed Profiles**:
   ```bash
   cd server && node seed.js
   ```
3. **Start Backend API (`http://localhost:4000`)**:
   ```bash
   cd server && node server.js
   ```
4. **Start Frontend Dev Server (`http://localhost:5173`)**:
   ```bash
   cd client && npm run dev
   ```
5. **Run Lint & Production Build Checks**:
   ```bash
   cd client && npm run lint && npm run build
   ```
