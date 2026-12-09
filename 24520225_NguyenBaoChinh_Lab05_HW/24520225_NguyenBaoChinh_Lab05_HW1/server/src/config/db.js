import mongoose from 'mongoose';

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) throw new Error('Missing MONGODB_URI');
  await mongoose.connect(uri);
  console.log(`[MongoDB] Connected: ${mongoose.connection.name}`);
}
