import 'dotenv/config';
import mongoose from 'mongoose';
import { Reel } from './models/Reel.js';

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');
await mongoose.connect(process.env.MONGODB_URI);

await Reel.deleteMany({});
await Reel.insertMany([
  {
    title: 'Himass — Erangel Clutch POV Analysis',
    player: 'Himass',
    description: 'Frame-by-frame crosshair placement & recoil telemetry check.',
    audioTrack: 'Original Match Comms — PUBG Global Series Replay',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    endorsements: 12,
  },
  {
    title: 'TanVuu — Miramar Smoke Spray Verification',
    player: 'TanVuu',
    description: 'Audio cue alignment and minimap callout synchronization.',
    audioTrack: 'LAN Stage Feed — #JusticeForHimassTanVuu Archive',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    endorsements: 19,
  },
  {
    title: 'Dual POV — KRAFTON Ban Timeline Breakdown',
    player: 'Himass & TanVuu',
    description: 'Server-tick comparison and zero-anomaly input logs.',
    audioTrack: 'Technical Audit Commentary — S3T Evidence Desk',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    endorsements: 27,
  },
]);

console.log('Seeded reels successfully!');
await mongoose.disconnect();
