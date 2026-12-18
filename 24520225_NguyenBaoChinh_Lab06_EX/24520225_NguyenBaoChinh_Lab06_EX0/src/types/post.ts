import { z } from 'zod';

export const postSchema = z.object({
  _id: z.string().min(1),
  user: z.string().min(1),
  caption: z.string(),
  imageUrl: z.string().optional(),
  timestamp: z.string().optional(),
});

export type Post = z.infer<typeof postSchema>;
