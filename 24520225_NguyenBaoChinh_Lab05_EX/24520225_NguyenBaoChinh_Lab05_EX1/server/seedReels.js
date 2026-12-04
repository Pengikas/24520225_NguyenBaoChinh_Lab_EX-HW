import 'dotenv/config';
import mongoose from 'mongoose';
import { Reel } from './models/Reel.js';

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');
await mongoose.connect(process.env.MONGODB_URI);

await Reel.deleteMany({});
await Reel.insertMany([
  {
    title: 'Himass — Handcam POV 60fps Erangel Clutch Telemetry',
    player: 'Himass',
    description:
      '60fps Handcam POV verification: raw mouse-hand kinematics, frame-by-frame crosshair placement & zero-macro recoil telemetry.',
    audioTrack: 'Handcam POV 60fps Stage Audio — PGS Erangel Replay (#JusticeForHimassTanVuu)',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    endorsements: 12,
  },
  {
    title: 'TanVuu — Handcam POV 60fps Miramar Smoke Spray Audit',
    player: 'TanVuu',
    description:
      'Full Handcam POV telemetry check: desk-cam micro-adjustments synced with minimap callouts and LAN audio cues.',
    audioTrack: 'LAN Handcam Feed — #JusticeForHimassTanVuu Telemetry Archive',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    endorsements: 19,
  },
  {
    title: 'Dual Handcam POV 60fps — KRAFTON Ban Telemetry & Petition',
    player: 'Himass & TanVuu',
    description:
      'Post-ban PGS viewership dropped ~66%; side-by-side 60fps Handcam telemetry & server-tick audit backing the community petition.',
    audioTrack: 'S3T Evidence Desk — Handcam POV Telemetry & Atomic Petition Audit',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    endorsements: 27,
  },
]);

console.log('Seeded reels successfully!');
await mongoose.disconnect();
