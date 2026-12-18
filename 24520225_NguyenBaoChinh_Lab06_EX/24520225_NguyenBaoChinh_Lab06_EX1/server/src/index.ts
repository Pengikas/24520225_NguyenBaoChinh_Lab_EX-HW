import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { connectDatabase } from './config/db.js';
import { globalErrorHandler } from './middleware/errorHandler.js';
import { mediaRouter } from './routes/media.routes.js';
import { postsRouter } from './routes/posts.routes.js';

const app = express();
const PORT = Number(process.env.PORT ?? 8000);

app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.use('/api/v2/media', mediaRouter);
app.use('/api/v2/posts', postsRouter);

// Express 5 automatically forwards rejected promises to this error middleware
app.use(globalErrorHandler);

async function bootstrap(): Promise<void> {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`[Server] Express 5 listening on http://localhost:${PORT}`);
  });
}

void bootstrap();
