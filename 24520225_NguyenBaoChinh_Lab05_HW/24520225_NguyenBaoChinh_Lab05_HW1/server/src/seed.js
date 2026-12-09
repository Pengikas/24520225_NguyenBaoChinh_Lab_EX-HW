import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { Reel } from './models/Reel.js';
import { AppealSignature } from './models/AppealSignature.js';
import { SEED_REELS } from './data/caseData.js';

async function seed() {
  await connectDB();
  await Reel.syncIndexes();
  await AppealSignature.syncIndexes();

  for (const item of SEED_REELS) {
    const { endorseCount, ...metadata } = item;
    await Reel.findOneAndUpdate(
      { caseCode: item.caseCode },
      { $set: metadata, $setOnInsert: { endorseCount } },
      { upsert: true, new: true }
    );
  }

  console.log(`[Seed] Total reels in DB: ${await Reel.countDocuments()}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
