import express from 'express';
import { Message, ALLOWED_ROOMS } from '../models/Message.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { getPusher } from '../config/pusher.js';
import { isChangeStreamActive } from '../realtime/changeStream.js';

export const roomsRouter = express.Router();

const ROOM_METADATA = [
  {
    id: 'community-appeal-hub',
    name: 'Community Appeal Hub',
    subtitle: '#JusticeForHimassTanVuu • Evidence Verification',
  },
  {
    id: 'hen-ho-nhung-khong-yeu',
    name: 'Hen Ho Nhung Khong Yeu',
    subtitle: 'Khiem & Huong Giang • Tactical Room',
  },
];

// GET /api/v2/rooms
roomsRouter.get('/rooms', (_req, res) => {
  res.json({ rooms: ROOM_METADATA });
});

// GET /api/v2/rooms/:roomId/messages
roomsRouter.get('/rooms/:roomId/messages', async (req, res) => {
  const { roomId } = req.params;
  if (!ALLOWED_ROOMS.includes(roomId)) {
    return res.status(404).json({ error: 'ROOM_NOT_FOUND', message: 'Unknown roomId.' });
  }
  const messages = await Message.find({ roomId }).sort({ createdAt: 1 }).limit(100).lean();
  res.json({ roomId, count: messages.length, messages });
});

// POST /api/v2/rooms/:roomId/messages (MUST pass verifyFirebaseToken -> HTTP 401 if invalid)
roomsRouter.post('/rooms/:roomId/messages', verifyFirebaseToken, async (req, res) => {
  const { roomId } = req.params;
  if (!ALLOWED_ROOMS.includes(roomId)) {
    return res.status(404).json({ error: 'ROOM_NOT_FOUND', message: 'Unknown roomId.' });
  }

  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text || text.length > 1000) {
    return res.status(400).json({ error: 'INVALID_TEXT', message: 'Text must be 1..1000 chars.' });
  }

  const created = await Message.create({
    roomId,
    senderUid: req.user.uid,
    senderName: req.user.name,
    senderAvatar: req.user.picture,
    text,
  });

  // Fallback only when local MongoDB lacks a Replica Set (on Atlas, the Change Stream broadcasts automatically)
  if (!isChangeStreamActive()) {
    const pusher = getPusher();
    if (pusher) {
      await pusher.trigger(`room-${roomId}`, 'new-message', {
        _id: String(created._id),
        roomId: created.roomId,
        senderUid: created.senderUid,
        senderName: created.senderName,
        senderAvatar: created.senderAvatar,
        text: created.text,
        createdAt: created.createdAt,
      });
    }
  }

  return res.status(201).json({ message: created });
});
