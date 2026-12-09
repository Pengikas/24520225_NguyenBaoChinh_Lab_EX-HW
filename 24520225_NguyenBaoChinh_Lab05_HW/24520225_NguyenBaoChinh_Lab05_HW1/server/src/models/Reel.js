import mongoose from 'mongoose';

const telemetrySchema = new mongoose.Schema(
  {
    fps: { type: Number, required: true, default: 60 },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, required: true },
    weapon: { type: String, required: true },
    optic: { type: String, required: true },
    handcamVerified: { type: Boolean, default: true },
  },
  { _id: false }
);

const reelSchema = new mongoose.Schema(
  {
    caseCode: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    playerTag: {
      type: String,
      required: true,
      enum: ['Himass', 'TanVuu'],
      index: true,
    },
    team: { type: String, required: true },
    tournamentStage: {
      type: String,
      required: true,
      enum: [
        'PGS Group Stage',
        'PGS Grand Finals',
        'PUBG Nations Cup',
        'Handcam Audit Lab',
      ],
      index: true,
    },
    matchDate: { type: String, required: true },
    videoUrl: { type: String, required: true },
    telemetry: { type: telemetrySchema, required: true },
    summary: { type: String, required: true },
    endorseCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export const Reel = mongoose.model('Reel', reelSchema);
