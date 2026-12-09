import express from 'express';
import cors from 'cors';
import { reelsRouter } from './routes/reels.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'justice-for-himass-tanvuu-api' });
  });

  app.use('/api/v2', reelsRouter);
  app.use(errorHandler);
  return app;
}
