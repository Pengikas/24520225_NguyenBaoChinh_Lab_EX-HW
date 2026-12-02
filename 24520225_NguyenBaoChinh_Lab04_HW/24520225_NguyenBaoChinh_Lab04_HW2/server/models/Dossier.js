import mongoose from 'mongoose';

const dossierSchema = new mongoose.Schema({
  playerID: { type: String, required: true, unique: true, lowercase: true, trim: true },
  playerName: { type: String, required: true },
  team: { type: String, required: true },
  offense: { type: String, required: true },
  banMonths: { type: Number, required: true },
  precedentAvgMonths: { type: Number, required: true },
  severityScore: { type: Number, required: true, min: 1, max: 10 }, // 1 - 10
  slaDeadline: { type: Date, required: true },
});

export const Dossier = mongoose.model('Dossier', dossierSchema);
