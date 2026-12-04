import express from 'express';
import { Reel } from '../models/Reel.js';

const router = express.Router();

// GET /api/v2/reels — lấy danh sách reels (tối ưu đọc bằng .lean())
router.get('/api/v2/reels', async (req, res, next) => {
  try {
    const reels = await Reel.find().sort({ createdAt: -1 }).lean();
    res.json(reels);
  } catch (err) {
    next(err);
  }
});

// POST /api/v2/reels — thêm reel mới có kiểm tra schema
router.post('/api/v2/reels', async (req, res, next) => {
  try {
    const created = await Reel.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v2/reels/:id/endorse — Atomic $inc chống race condition
router.patch('/api/v2/reels/:id/endorse', async (req, res, next) => {
  try {
    const updated = await Reel.findByIdAndUpdate(
      req.params.id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ error: 'Reel not found' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
