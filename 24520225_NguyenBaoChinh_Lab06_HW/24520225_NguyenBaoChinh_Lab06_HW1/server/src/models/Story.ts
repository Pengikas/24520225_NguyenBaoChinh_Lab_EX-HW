import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const storySchema = new Schema(
  {
    authorUid: { type: String, required: true, index: true },
    authorName: { type: String, required: true, trim: true },
    authorAvatar: { type: String, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 90 },
    incidentLocation: { type: String, required: true, trim: true, maxlength: 100 },
    mediaUrl: { type: String, required: true, trim: true },
    mediaAlt: { type: String, required: true, trim: true, maxlength: 200 },
    severity: {
      type: String,
      enum: ['update', 'urgent', 'verified'],
      default: 'update',
    },
    clientMutationId: { type: String, trim: true },
  },
  {
    timestamps: true,
  }
);

storySchema.index({ createdAt: -1 });

export type StoryDoc = InferSchemaType<typeof storySchema>;
export const Story = mongoose.model('Story', storySchema);
