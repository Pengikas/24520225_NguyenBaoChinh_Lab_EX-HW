import crypto from 'node:crypto';
import express from 'express';
import mongoose from 'mongoose';
import { Reel } from '../models/Reel.js';
import { AppealSignature } from '../models/AppealSignature.js';
import { CASE_TIMELINE } from '../data/caseData.js';

export const reelsRouter = express.Router();

function createVoterFingerprint(rawVoterHash, req) {
  const trimmed = typeof rawVoterHash === 'string' ? rawVoterHash.trim() : '';
  const source = trimmed || `${req.ip || 'unknown'}|${req.get('user-agent') || 'unknown'}`;
  return crypto.createHash('sha256').update(source).digest('hex');
}

// GET /api/v2/reels
reelsRouter.get('/reels', async (req, res) => {
  const { player, stage, voterHash } = req.query;
  const filter = {};
  if (player && player !== 'ALL') filter.playerTag = player;
  if (stage && stage !== 'ALL') filter.tournamentStage = stage;

  const reels = await Reel.find(filter).sort({ createdAt: 1 }).lean();

  let endorsedSet = new Set();
  if (voterHash && typeof voterHash === 'string' && voterHash.trim().length > 0) {
    const voterFingerprint = createVoterFingerprint(voterHash, req);
    const sigs = await AppealSignature.find({
      voterHash: { $in: [voterHash.trim(), voterFingerprint] },
    })
      .select('reelId')
      .lean();
    endorsedSet = new Set(sigs.map((s) => String(s.reelId)));
  }

  res.json({
    count: reels.length,
    caseId: CASE_TIMELINE.caseId,
    reels: reels.map((r) => ({
      ...r,
      endorsedByMe: endorsedSet.has(String(r._id)),
    })),
  });
});

// GET /api/v2/case-timeline
reelsRouter.get('/case-timeline', (_req, res) => {
  res.json(CASE_TIMELINE);
});

// PATCH /api/v2/reels/:id/endorse — Idempotent Atomic $inc (HTTP 409 on E11000)
reelsRouter.patch('/reels/:id/endorse', async (req, res) => {
  const { id } = req.params;
  const voterHash = req.body?.voterHash || req.header('x-voter-hash');

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      error: 'INVALID_REEL_ID',
      message: 'Reel ID must be a valid ObjectId.',
    });
  }

  if (!voterHash || typeof voterHash !== 'string' || voterHash.trim().length < 8) {
    return res.status(400).json({
      error: 'INVALID_VOTER_HASH',
      message: 'voterHash (>= 8 chars) is required.',
    });
  }

  const exists = await Reel.exists({ _id: id });
  if (!exists) {
    return res.status(404).json({
      error: 'REEL_NOT_FOUND',
      message: 'Telemetry reel not found.',
    });
  }

  const voterFingerprint = createVoterFingerprint(voterHash, req);

  // 1. Insert chữ ký trước — compound unique index { reelId, voterHash } sẽ ném E11000 nếu đã ký
  await AppealSignature.create({ reelId: id, voterHash: voterFingerprint });

  // 2. Atomic $inc tăng endorseCount lên 1
  const updatedReel = await Reel.findByIdAndUpdate(
    id,
    { $inc: { endorseCount: 1 } },
    { new: true }
  ).lean();

  return res.status(200).json({
    endorsed: true,
    voterFingerprint,
    reel: { ...updatedReel, endorsedByMe: true },
  });
});
