import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';
import { Swipe } from './models/Swipe.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// 1. Environment Variable Security Guard
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');

// 2. Modern Connection Syntax (Zero Deprecated Flags in Mongoose 8)
await mongoose.connect(process.env.MONGODB_URI);

// 3. Async/Await GET Endpoint (Optimized read via .lean())
app.get('/api/profiles', async (req, res) => {
  const profiles = await Profile.find().lean();
  res.json(profiles);
});

// 4. Async/Await POST Endpoint with Try/Catch Block
app.post('/api/swipe', async (req, res) => {
  try {
    const record = await Swipe.create(req.body);
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/server-time', (req, res) => {
  res.json({ now: Date.now() });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
