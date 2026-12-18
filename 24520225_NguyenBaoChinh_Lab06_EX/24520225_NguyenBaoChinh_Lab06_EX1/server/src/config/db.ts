import mongoose from 'mongoose';

export async function connectDatabase(): Promise<void> {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('Missing MONGODB_URI environment variable');
  }

  await mongoose.connect(mongoUri);
  console.log('[DB] Connected to MongoDB via Mongoose 8');
}
