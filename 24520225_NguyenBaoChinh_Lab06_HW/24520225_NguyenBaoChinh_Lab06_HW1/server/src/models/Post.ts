import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from 'mongoose';
import { EVIDENCE_CATEGORIES } from '@justice/shared';

const commentSubSchema = new Schema(
  {
    authorUid: { type: String, required: true, trim: true },
    authorName: { type: String, required: true, trim: true },
    authorAvatar: { type: String, trim: true },
    body: { type: String, required: true, trim: true, maxlength: 600 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const postSchema = new Schema(
  {
    authorUid: { type: String, required: true, index: true },
    authorName: { type: String, required: true, trim: true },
    authorEmail: { type: String, trim: true },
    authorAvatar: { type: String, trim: true },
    caption: { type: String, required: true, trim: true, maxlength: 2000 },
    category: {
      type: String,
      enum: EVIDENCE_CATEGORIES,
      default: 'eyewitness',
    },
    location: { type: String, trim: true, default: '' },
    tags: { type: [String], default: ['JusticeForHimassTanVuu'] },
    mediaUrl: { type: String, required: true, trim: true },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    mediaAlt: { type: String, required: true, trim: true, maxlength: 240 },
    likedBy: { type: [String], default: [] },
    likesCount: { type: Number, default: 0, min: 0 },
    comments: { type: [commentSubSchema], default: [] },
    verifiedEvidence: { type: Boolean, default: false },
    clientMutationId: { type: String, trim: true },
  },
  {
    timestamps: true,
  }
);

postSchema.index({ createdAt: -1 });

export type PostDoc = InferSchemaType<typeof postSchema>;
export type HydratedPostDoc = HydratedDocument<PostDoc>;

export const Post = mongoose.model('Post', postSchema);
