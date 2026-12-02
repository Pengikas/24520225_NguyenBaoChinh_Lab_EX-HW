import 'dotenv/config';
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');
await mongoose.connect(process.env.MONGODB_URI);

await Profile.deleteMany({});
await Profile.insertMany([
  { name: 'Minh Anh', age: 21, vibe: 'Cà phê tối', bio: 'Hẹn hò nhưng không yêu.', imageUrl: 'https://picsum.photos/seed/s1/400/500' },
  { name: 'Gia Huy', age: 22, vibe: 'Indie & Guitar', bio: 'Code React ban ngày, guitar ban đêm.', imageUrl: 'https://picsum.photos/seed/s2/400/500' },
  { name: 'Thảo Vy', age: 20, vibe: 'Phim rạp', bio: 'Cuối tuần đi xem phim.', imageUrl: 'https://picsum.photos/seed/s3/400/500' },
]);

console.log('Seeded profiles!');
await mongoose.disconnect();
