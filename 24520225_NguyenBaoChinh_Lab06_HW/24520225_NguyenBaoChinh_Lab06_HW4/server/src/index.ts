import http from 'node:http';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { Post } from './models/Post.js';
import { mediaRouter } from './routes/media.js';
import { postsRouter } from './routes/posts.js';
import { storiesRouter } from './routes/stories.js';
import { authRouter } from './routes/auth.js';
import cloudinarySignRouter from './routes/cloudinarySign.js';
import { errorHandler } from './middleware/errorHandler.js';
import { attachLocalPusherRelay } from './services/realtime.js';
import { seedInitialEvidenceIfEmpty } from './seed.js';

const UPLOADS_ROOT = path.resolve(import.meta.dirname, '../uploads');

async function bootstrap(): Promise<void> {
  await connectDatabase();
  await seedInitialEvidenceIfEmpty();

  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.use('/uploads', express.static(UPLOADS_ROOT));

  app.get('/api/v2/health', async (_req, res) => {
    const indexes = await Post.collection.indexes();
    res.json({
      status: 'ok',
      expressVersion: '5.x',
      mediaProvider: env.MEDIA_PROVIDER,
      pusherChannel: env.PUSHER_CHANNEL,
      postIndexes: indexes.map((i) => i.key),
    });
  });

  app.use('/api/v2/auth', authRouter);
  app.use('/api/v2/media', mediaRouter);
  app.use('/api/v2/posts', postsRouter);
  app.use('/api/v2/stories', storiesRouter);
  app.use('/', cloudinarySignRouter);
  app.use('/api/v2/media', cloudinarySignRouter);

  app.use(errorHandler);

  const server = http.createServer(app);
  attachLocalPusherRelay(server);

  server.listen(env.PORT, () => {
    console.log(`🚀 Express 5 API listening at http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});
