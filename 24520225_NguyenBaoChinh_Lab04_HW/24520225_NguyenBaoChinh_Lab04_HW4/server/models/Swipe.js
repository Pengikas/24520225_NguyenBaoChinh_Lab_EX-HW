import mongoose from 'mongoose';

const swipeSchema = new mongoose.Schema(
  {
    profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile', required: true },
    type: { type: String, enum: ['LIKE', 'PASS'], required: true },
    direction: { type: String, enum: ['left', 'right', 'up'], required: true },
  },
  { timestamps: true }
);

export const Swipe = mongoose.model('Swipe', swipeSchema);
