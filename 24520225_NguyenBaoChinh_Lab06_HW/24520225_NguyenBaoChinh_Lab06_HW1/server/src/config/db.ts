import mongoose from 'mongoose';
import { env } from './env.js';
import { Post } from '../models/Post.js';
import { Story } from '../models/Story.js';

export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.MONGODB_URI);
  await Promise.all([Post.syncIndexes(), Story.syncIndexes()]);
  console.log(`✅ MongoDB connected: ${env.MONGODB_URI}`);
}
