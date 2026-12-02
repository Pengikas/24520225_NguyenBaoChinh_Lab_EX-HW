import 'dotenv/config';
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');
await mongoose.connect(process.env.MONGODB_URI);

await Profile.deleteMany({});
await Profile.insertMany([
  { name: 'Minh Anh', age: 21, vibe: 'Late-Night Coffee', bio: 'Casual dates, zero drama.', imageUrl: 'https://picsum.photos/seed/s1/400/500' },
  { name: 'Gia Huy', age: 22, vibe: 'Indie & Guitar', bio: 'Writing React by day, playing guitar by night.', imageUrl: 'https://picsum.photos/seed/s2/400/500' },
  { name: 'Thao Vy', age: 20, vibe: 'Cinema Lover', bio: 'Weekend movie marathons and popcorn.', imageUrl: 'https://picsum.photos/seed/s3/400/500' },
]);

console.log('Seeded profiles!');
await mongoose.disconnect();
