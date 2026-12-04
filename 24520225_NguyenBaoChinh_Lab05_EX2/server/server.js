import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';
import { Swipe } from './models/Swipe.js';
import messagesRouter from './routes/messages.js';
import { startMessageChangeStream } from './changeStream.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');

await mongoose.connect(process.env.MONGODB_URI);

// Khởi động MongoDB Change Stream sau khi kết nối DB
startMessageChangeStream();

// Giữ nguyên các endpoint cũ từ Lab 4 HW4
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

// Lab 5 Exercise 2.2 Real-Time Messaging API
app.use(messagesRouter);

// Express 5 Centralized Error Handler
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
