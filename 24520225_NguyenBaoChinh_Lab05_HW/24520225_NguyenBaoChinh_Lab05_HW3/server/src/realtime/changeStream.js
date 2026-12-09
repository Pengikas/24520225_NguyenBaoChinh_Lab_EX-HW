import { Message, ALLOWED_ROOMS } from '../models/Message.js';
import { getPusher } from '../config/pusher.js';

let changeStreamActive = false;

export function isChangeStreamActive() {
  return changeStreamActive;
}

export function startScopedChangeStream() {
  const pusher = getPusher();
  if (!pusher) {
    console.warn('[ChangeStream] Pusher env vars not set; real-time broadcast disabled.');
    return null;
  }

  // Scoped pipeline: watch only insert events belonging to the 2 allowed rooms
  const pipeline = [
    {
      $match: {
        operationType: 'insert',
        'fullDocument.roomId': { $in: ALLOWED_ROOMS },
      },
    },
  ];

  try {
    const stream = Message.watch(pipeline, { fullDocument: 'updateLookup' });
    changeStreamActive = true;

    stream.on('change', async (change) => {
      const doc = change.fullDocument;
      if (!doc) return;
      const channel = `room-${doc.roomId}`;
      try {
        await pusher.trigger(channel, 'new-message', {
          _id: String(doc._id),
          roomId: doc.roomId,
          senderUid: doc.senderUid,
          senderName: doc.senderName,
          senderAvatar: doc.senderAvatar,
          text: doc.text,
          createdAt: doc.createdAt,
        });
      } catch (err) {
        console.error('[Pusher] Trigger error:', err.message);
      }
    });

    stream.on('error', (err) => {
      changeStreamActive = false;
      console.warn('[ChangeStream] Requires MongoDB Replica Set / Atlas:', err.message);
    });

    console.log('[ChangeStream] Watching scoped rooms:', ALLOWED_ROOMS.join(', '));
    return stream;
  } catch (err) {
    changeStreamActive = false;
    console.warn('[ChangeStream] Failed to start:', err.message);
    return null;
  }
}
