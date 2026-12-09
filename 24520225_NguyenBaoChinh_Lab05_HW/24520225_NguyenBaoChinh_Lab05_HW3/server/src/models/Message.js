import mongoose from 'mongoose';

export const ALLOWED_ROOMS = [
  'community-appeal-hub',    // Community Appeal Hub (#JusticeForHimassTanVuu)
  'hen-ho-nhung-khong-yeu',  // 'Hen Ho Nhung Khong Yeu' (Khiem & Huong Giang)
];

const messageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      enum: ALLOWED_ROOMS,
      index: true,
    },
    senderUid: { type: String, required: true, trim: true },
    senderName: { type: String, required: true, trim: true, maxlength: 80 },
    senderAvatar: { type: String, default: '' },
    text: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
  },
  { timestamps: true }
);

messageSchema.index({ roomId: 1, createdAt: 1 });

export const Message = mongoose.model('Message', messageSchema);
