import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Dossier } from './models/Dossier.js';
import { Appeal } from './models/Appeal.js';

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI missing in environment variables');
}

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// GET all dossiers
app.get('/api/dossiers', async (req, res) => {
  try {
    const list = await Dossier.find().lean();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET dossier by playerID (404 when not found)
app.get('/api/dossiers/:playerID', async (req, res) => {
  try {
    const dossier = await Dossier.findOne({
      playerID: req.params.playerID.toLowerCase(),
    }).lean();
    if (!dossier) return res.status(404).json({ error: 'Dossier not found' });
    res.json({ ...dossier, serverTime: Date.now() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET appeals for a playerID
app.get('/api/appeals/:playerID', async (req, res) => {
  try {
    const appeals = await Appeal.find({
      playerID: req.params.playerID.toLowerCase(),
    })
      .sort({ createdAt: -1 })
      .lean();
    res.json(appeals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST appeal with client-server validation parity and SLA/dossier check
app.post('/api/appeals', async (req, res) => {
  try {
    const { playerID, representative, contactEmail, evidenceUrl, justification } = req.body;
    const normalizedPlayerID = typeof playerID === 'string' ? playerID.trim().toLowerCase() : '';
    const trimmedRepresentative = typeof representative === 'string' ? representative.trim() : '';
    const trimmedEmail = typeof contactEmail === 'string' ? contactEmail.trim() : '';
    const trimmedEvidenceUrl = typeof evidenceUrl === 'string' ? evidenceUrl.trim() : '';
    const trimmedJustification = typeof justification === 'string' ? justification.trim() : '';

    if (
      !normalizedPlayerID ||
      !trimmedRepresentative ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ) {
      return res.status(400).json({ error: 'Invalid playerID, representative, or email' });
    }
    if (!/^https?:\/\/.+/.test(trimmedEvidenceUrl) || trimmedJustification.length < 20) {
      return res.status(400).json({
        error: 'Evidence URL must start with http:// or https:// and justification >= 20 chars',
      });
    }

    const dossier = await Dossier.findOne({ playerID: normalizedPlayerID }).lean();
    if (!dossier) {
      return res.status(404).json({ error: 'Dossier not found for appeal submission' });
    }
    if (new Date(dossier.slaDeadline).getTime() <= Date.now()) {
      return res.status(400).json({ error: 'Appeal SLA deadline has expired' });
    }

    const created = await Appeal.create({
      playerID: normalizedPlayerID,
      representative: trimmedRepresentative,
      contactEmail: trimmedEmail,
      evidenceUrl: trimmedEvidenceUrl,
      justification: trimmedJustification,
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 4001;
mongoose.connect(process.env.MONGODB_URI).then(() => {
  console.log('Connected to MongoDB (Tribunal)');
  app.listen(PORT, () => console.log(`Tribunal API running on http://localhost:${PORT}`));
});
