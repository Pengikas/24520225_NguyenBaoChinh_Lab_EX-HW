import Pusher from 'pusher';
import { Message } from './models/Message.js';

const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID,
  key: process.env.PUSHER_KEY,
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.PUSHER_CLUSTER,
  useTLS: true,
});

export function startMessageChangeStream() {
  const messageStream = Message.watch([
    { $match: { operationType: 'insert' } }
  ]);

  messageStream.on('change', async (change) => {
    const doc = change.fullDocument;
    await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
      _id: doc._id.toString(),
      text: doc.text,
      senderName: doc.senderName,
      createdAt: doc.createdAt
    });
  });

  messageStream.on('error', (err) => {
    console.error('[ChangeStream Error] Requires MongoDB Atlas or local Replica Set:', err.message);
  });

  console.log('MongoDB Change Stream watching Message inserts...');
  return messageStream;
}
