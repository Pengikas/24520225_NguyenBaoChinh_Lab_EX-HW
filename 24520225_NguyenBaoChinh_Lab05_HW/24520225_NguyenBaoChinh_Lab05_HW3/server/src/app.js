import express from 'express';
import cors from 'cors';
import { roomsRouter } from './routes/rooms.js';

export function createApp() {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'hw3-multi-room-chat-api' });
  });

  app.use('/api/v2', roomsRouter);

  app.use((err, _req, res, _next) => {
    res.status(err?.statusCode || 500).json({
      error: 'INTERNAL_SERVER_ERROR',
      message: err?.message || 'Unexpected error',
    });
  });

  return app;
}
