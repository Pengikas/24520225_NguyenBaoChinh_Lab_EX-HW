import { Schema, model, type InferSchemaType } from 'mongoose';

const postSchema = new Schema(
  {
    authorUid: {
      type: String,
      required: true,
      trim: true,
    },
    caption: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    mediaUrl: {
      type: String,
      required: false,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound database index tối ưu hóa truy vấn .sort({ createdAt: -1 })
postSchema.index({ authorUid: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });

export type PostDocument = InferSchemaType<typeof postSchema>;
export const PostModel = model('Post', postSchema);
