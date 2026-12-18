import { z } from 'zod';

export const postSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  caption: z.string(),
  mediaUrl: z.string().url().optional(),
  createdAt: z.string().optional(),
});

export type Post = z.infer<typeof postSchema>;
