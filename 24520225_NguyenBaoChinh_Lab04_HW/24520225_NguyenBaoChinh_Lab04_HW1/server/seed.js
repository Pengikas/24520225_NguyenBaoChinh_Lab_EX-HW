import 'dotenv/config';
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';

const sampleProfiles = [
  { name: 'Minh Anh', age: 21, vibe: 'Cà phê tối & chill', bio: 'Thích đi dạo phố đi bộ, không ràng buộc.', imageUrl: 'https://picsum.photos/seed/p1/400/500' },
  { name: 'Gia Huy', age: 22, vibe: 'Chạy deadline cùng nhau', bio: 'Code React ban ngày, chơi guitar ban đêm.', imageUrl: 'https://picsum.photos/seed/p2/400/500' },
  { name: 'Thảo Vy', age: 20, vibe: 'Phim rạp & trà sữa', bio: 'Hẹn cuối tuần xem phim, không hỏi chuyện tương lai.', imageUrl: 'https://picsum.photos/seed/p3/400/500' },
  { name: 'Quốc Bảo', age: 23, vibe: 'Phượt Đà Lạt', bio: 'Thích chụp ảnh film và nghe indie.', imageUrl: 'https://picsum.photos/seed/p4/400/500' },
];

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');
  await mongoose.connect(process.env.MONGODB_URI);
  await Profile.deleteMany({});
  await Profile.insertMany(sampleProfiles);
  console.log('Seeded profiles successfully!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
