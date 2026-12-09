import 'dotenv/config';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { Reel } from './models/Reel.js';
import { AppealSignature } from './models/AppealSignature.js';

const PORT = process.env.PORT || 4000;

async function bootstrap() {
  await connectDB();
  await Reel.syncIndexes();
  await AppealSignature.syncIndexes();

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[API] Express 5 running at http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('[API] Failed to start:', err);
  process.exit(1);
});
