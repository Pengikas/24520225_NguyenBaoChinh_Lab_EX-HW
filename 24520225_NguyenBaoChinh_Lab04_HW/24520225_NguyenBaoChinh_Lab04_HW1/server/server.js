import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';
import { Swipe } from './models/Swipe.js';

// 1. Security guard (DO NOT hardcode URI)
if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI missing in environment variables');
}

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// 2. GET /api/profiles using async/await + .lean()
app.get('/api/profiles', async (req, res) => {
  try {
    const profiles = await Profile.find().lean();
    res.json(profiles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. POST /api/swipe with payload validation + try/catch
app.post('/api/swipe', async (req, res) => {
  try {
    const { profileId, action } = req.body;
    if (!profileId || !['LIKE', 'PASS', 'SUPER'].includes(action)) {
      return res.status(400).json({ error: 'Invalid profileId or action' });
    }
    const record = await Swipe.create({ profileId, action });
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 4. Connect Mongoose 8 (DO NOT use useNewUrlParser / useUnifiedTopology)
const PORT = process.env.PORT || 4000;
mongoose.connect(process.env.MONGODB_URI).then(() => {
  console.log('Connected to MongoDB');
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
