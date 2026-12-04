import mongoose from 'mongoose';

const reelSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    player: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    audioTrack: {
      type: String,
      default: 'Original Tournament Audio — #JusticeForHimassTanVuu',
      trim: true,
    },
    videoUrl: {
      type: String,
      required: true,
      trim: true,
    },
    // Schema Correction: thay thế likes: String cũ bằng numeric endorsements có validation
    endorsements: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

export const Reel = mongoose.model('Reel', reelSchema);
