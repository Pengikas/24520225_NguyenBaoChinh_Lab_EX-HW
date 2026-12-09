import 'dotenv/config';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { startScopedChangeStream } from './realtime/changeStream.js';

const PORT = process.env.PORT || 4000;

async function bootstrap() {
  await connectDB();
  startScopedChangeStream();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[API] Express 5 listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('[API] Startup error:', err);
  process.exit(1);
});
