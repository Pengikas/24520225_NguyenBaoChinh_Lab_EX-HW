import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';
import { Swipe } from './models/Swipe.js';
import reelsRouter from './routes/reels.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// 1. Environment Variable Security Guard
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');

// 2. Modern Connection Syntax (Zero Deprecated Flags in Mongoose 8+)
await mongoose.connect(process.env.MONGODB_URI);

// 3. Existing Lab 4 HW4 Endpoints (preserved intact)
app.get('/api/profiles', async (req, res) => {
  const profiles = await Profile.find().lean();
  res.json(profiles);
});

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

// 4. Lab 5 Exercise 1.2 Reels REST API Router
app.use(reelsRouter);

// 5. Express 5 Centralized Error Handler (bắt CastError / ValidationError từ next(err))
app.use((err, req, res, next) => {
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid Reel ID format' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
