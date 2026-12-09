import mongoose from 'mongoose';

const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reel',
      required: true,
    },
    voterHash: {
      type: String,
      required: true,
      trim: true,
      minlength: 8,
      maxlength: 128,
    },
    signedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Compound unique index theo đúng đặc tả đề bài -> tự ném E11000 khi trùng
appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignature = mongoose.model(
  'AppealSignature',
  appealSignatureSchema
);
