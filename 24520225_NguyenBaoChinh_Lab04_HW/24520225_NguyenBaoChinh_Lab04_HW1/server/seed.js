import 'dotenv/config';
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';

const sampleProfiles = [
  { name: 'Alex Morgan', age: 21, vibe: 'Late-night coffee & chill', bio: 'Love evening city walks, keeping things casual.', imageUrl: 'https://picsum.photos/seed/p1/400/500' },
  { name: 'Liam Carter', age: 22, vibe: 'Co-working & deadline buddies', bio: 'Coding React by day, playing acoustic guitar by night.', imageUrl: 'https://picsum.photos/seed/p2/400/500' },
  { name: 'Chloe Evans', age: 20, vibe: 'Cinema & boba runs', bio: 'Down for weekend movies, no future-talk pressure.', imageUrl: 'https://picsum.photos/seed/p3/400/500' },
  { name: 'Noah Brooks', age: 23, vibe: 'Weekend road trips', bio: 'Into 35mm film photography and indie playlists.', imageUrl: 'https://picsum.photos/seed/p4/400/500' },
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
