import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { requireFirebaseAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { PostModel } from '../models/Post.js';

export const postsRouter = Router();

const createPostSchema = z.object({
  caption: z.string().trim().min(1).max(2000),
  mediaUrl: z.string().url().optional(),
});

postsRouter.get('/', async (_req: Request, res: Response) => {
  const posts = await PostModel.find()
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  res.status(200).json(posts);
});

// Bước 3 của Direct-Upload: Lightweight Metadata Persistence
postsRouter.post(
  '/',
  requireFirebaseAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    const parsed = createPostSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid post payload',
        details: parsed.error.flatten(),
      });
      return;
    }

    const created = await PostModel.create({
      authorUid: req.user!.uid,
      caption: parsed.data.caption,
      mediaUrl: parsed.data.mediaUrl,
    });

    res.status(201).json(created);
  }
);
