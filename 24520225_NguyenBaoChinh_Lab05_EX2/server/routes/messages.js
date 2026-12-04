import express from 'express';
import { Message } from '../models/Message.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';

const router = express.Router();

// GET lịch sử tin nhắn theo roomId
router.get('/api/v2/rooms/:roomId/messages', async (req, res, next) => {
  try {
    const messages = await Message.find({ roomId: req.params.roomId })
      .sort({ createdAt: 1 })
      .limit(100)
      .lean();
    res.json(messages);
  } catch (err) {
    next(err);
  }
});

// POST tin nhắn mới (bắt buộc xác thực Firebase ID Token -> Change Stream tự broadcast)
router.post('/api/v2/rooms/:roomId/messages', verifyFirebaseToken, async (req, res, next) => {
  try {
    const created = await Message.create({
      roomId: req.params.roomId,
      senderUid: req.user.uid,
      senderName: req.user.name,
      role: req.user.role,
      text: req.body.text,
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

export default router;
