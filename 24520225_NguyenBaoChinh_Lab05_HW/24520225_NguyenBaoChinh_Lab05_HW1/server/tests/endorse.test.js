import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { Reel } from '../src/models/Reel.js';
import { AppealSignature } from '../src/models/AppealSignature.js';

const TEST_URI = 'mongodb://127.0.0.1:27017/justice_himass_tanvuu_test';

describe('PATCH /api/v2/reels/:id/endorse — Idempotent Atomic $inc', () => {
  let app;
  let reel;

  before(async () => {
    await mongoose.connect(TEST_URI);
    await Reel.deleteMany({});
    await AppealSignature.deleteMany({});
    await Reel.syncIndexes();
    await AppealSignature.syncIndexes();

    reel = await Reel.create({
      caseCode: 'TEST-EVD-001',
      title: 'Himass Test Clip',
      playerTag: 'Himass',
      team: 'CERBERUS Esports',
      tournamentStage: 'PGS Grand Finals',
      matchDate: '2026-09-23',
      videoUrl: 'https://example.com/clip.mp4',
      telemetry: {
        fps: 60,
        verticalRecoilDeg: 1.4,
        syncOffsetMs: 2.0,
        weapon: 'Beryl M762',
        optic: '6x',
        handcamVerified: true,
      },
      summary: 'Test telemetry record.',
      endorseCount: 10,
    });

    app = createApp();
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('returns 200 and increments atomically on 1st vote, then 409 (E11000) on duplicate', async () => {
    const voterHash = 'voter-hash-uit-24520225';

    const first = await request(app)
      .patch(`/api/v2/reels/${reel._id}/endorse`)
      .send({ voterHash });
    assert.equal(first.status, 200);
    assert.equal(first.body.reel.endorseCount, 11);

    const second = await request(app)
      .patch(`/api/v2/reels/${reel._id}/endorse`)
      .send({ voterHash });
    assert.equal(second.status, 409);
    assert.equal(second.body.code, 'E11000');

    const fresh = await Reel.findById(reel._id).lean();
    assert.equal(fresh.endorseCount, 11);
  });
});
