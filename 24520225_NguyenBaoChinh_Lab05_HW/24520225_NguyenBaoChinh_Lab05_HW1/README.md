# Homework 1: #JusticeForHimassTanVuu Telemetry Reels Platform (UIT // S3T Lab 5)

## Run Demo Locally
1. Start MongoDB: `/Users/chinh/mongodb/bin/mongod --dbpath ~/.mongodb-data --port 27017`
2. Seed esports case data: `npm --prefix server run seed`
3. Start Backend (Express 5 on `:4000`): `npm --prefix server run dev`
4. Start Frontend (Vite React on `:5173`): `npm --prefix client run dev`

## Code Contract Reference (Part 2, Slide 30)
- **Mongoose 8 Unique Index:** `AppealSignature` compound unique index `{ reelId: 1, voterHash: 1 }`.
- **Idempotent Atomic Endorse:** `PATCH /api/v2/reels/:id/endorse` inserts `AppealSignature` first, then runs atomic `$inc` on `Reel.endorseCount`. Duplicate `voterHash` triggers MongoDB `E11000` -> returns **HTTP 409 Conflict**.
- **Endpoints:** `GET /api/v2/reels`, `GET /api/v2/case-timeline`, `PATCH /api/v2/reels/:id/endorse`.

## Verification
- `npm --prefix server test` (verifies atomic `$inc` & `E11000` -> `409`)
- `npm --prefix client run build` (verifies production bundle)
