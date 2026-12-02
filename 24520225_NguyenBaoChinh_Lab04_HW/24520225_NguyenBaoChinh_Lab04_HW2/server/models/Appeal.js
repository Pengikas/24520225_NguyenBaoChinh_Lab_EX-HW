import mongoose from 'mongoose';

const appealSchema = new mongoose.Schema(
  {
    playerID: { type: String, required: true, lowercase: true, trim: true },
    representative: { type: String, required: true },
    contactEmail: { type: String, required: true },
    evidenceUrl: { type: String, required: true },
    justification: { type: String, required: true },
  },
  { timestamps: true }
);

export const Appeal = mongoose.model('Appeal', appealSchema);
