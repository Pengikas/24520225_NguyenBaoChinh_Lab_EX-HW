import 'dotenv/config';
import mongoose from 'mongoose';
import { Dossier } from './models/Dossier.js';

const now = Date.now();
const dossiers = [
  {
    playerID: 'himass',
    playerName: 'Himass',
    team: 'CERBERUS Esports',
    offense: 'Disputed Fair-Play Ruling (Case #FP-2026-01)',
    banMonths: 12,
    precedentAvgMonths: 3,
    severityScore: 4,
    slaDeadline: new Date(now + 48 * 60 * 60 * 1000), // 48 hours from seed time
  },
  {
    playerID: 'tanvuu',
    playerName: 'TanVuu',
    team: 'All Gamers Global',
    offense: 'Tournament Integrity Conduct Review (Case #FP-2026-02)',
    banMonths: 6,
    precedentAvgMonths: 3,
    severityScore: 5,
    slaDeadline: new Date(now + 24 * 60 * 60 * 1000), // 24 hours from seed time
  },
];

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');
  await mongoose.connect(process.env.MONGODB_URI);
  await Dossier.deleteMany({});
  await Dossier.insertMany(dossiers);
  console.log('Seeded Himass & TanVuu dossiers!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
