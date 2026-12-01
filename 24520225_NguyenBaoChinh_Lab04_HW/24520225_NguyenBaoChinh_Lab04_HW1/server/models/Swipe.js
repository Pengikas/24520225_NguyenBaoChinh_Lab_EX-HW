import mongoose from 'mongoose';

const swipeSchema = new mongoose.Schema(
  {
    profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile', required: true },
    action: { type: String, enum: ['LIKE', 'PASS', 'SUPER'], required: true },
  },
  { timestamps: true }
);

export const Swipe = mongoose.model('Swipe', swipeSchema);
