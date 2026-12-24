import { Router } from 'express';
import mongoose from 'mongoose';
import {
  CreatePostSchema,
  CreateCommentSchema,
  PUSHER_EVENTS,
  type PostDTO,
} from '@justice/shared';
import { Post } from '../models/Post.js';
import { requireFirebaseAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { publishDeltaEvent } from '../services/realtime.js';

export const postsRouter = Router();

function serializePost(doc: InstanceType<typeof Post>): PostDTO {
  const obj = doc.toObject();
  return {
    _id: String(obj._id),
    authorUid: obj.authorUid,
    authorName: obj.authorName,
    authorEmail: obj.authorEmail ?? undefined,
    authorAvatar: obj.authorAvatar ?? undefined,
    caption: obj.caption,
    category: obj.category as PostDTO['category'],
    location: obj.location ?? '',
    tags: obj.tags ?? [],
    mediaUrl: obj.mediaUrl,
    mediaType: obj.mediaType as PostDTO['mediaType'],
    mediaAlt: obj.mediaAlt,
    likedBy: obj.likedBy ?? [],
    likesCount: obj.likesCount ?? 0,
    comments: (obj.comments ?? []).map((c) => ({
      _id: String(c._id),
      authorUid: c.authorUid,
      authorName: c.authorName,
      authorAvatar: c.authorAvatar ?? undefined,
      body: c.body,
      createdAt: new Date(c.createdAt ?? Date.now()).toISOString(),
    })),
    verifiedEvidence: Boolean(obj.verifiedEvidence),
    clientMutationId: obj.clientMutationId ?? undefined,
    createdAt: new Date(obj.createdAt).toISOString(),
    updatedAt: new Date(obj.updatedAt).toISOString(),
  };
}

postsRouter.get('/', async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 30, 50);
  const posts = await Post.find().sort({ createdAt: -1 }).limit(limit);
  res.json({ items: posts.map(serializePost) });
});

postsRouter.post(
  '/',
  requireFirebaseAuth,
  validateBody(CreatePostSchema),
  async (req, res) => {
    const user = req.user!;
    const created = await Post.create({
      ...req.body,
      authorUid: user.uid,
      authorName: user.name,
      authorEmail: user.email,
      authorAvatar: user.picture,
    });

    const dto = serializePost(created);
    await publishDeltaEvent(PUSHER_EVENTS.POST_CREATED, dto);
    res.status(201).json(dto);
  }
);

postsRouter.post('/:id/like', requireFirebaseAuth, async (req, res) => {
  const id = String(req.params.id ?? '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: 'INVALID_ID', message: 'Invalid post _id.' });
    return;
  }

  const post = await Post.findById(id);
  if (!post) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'Post not found.' });
    return;
  }

  const uid = req.user!.uid;
  const idx = post.likedBy.indexOf(uid);
  if (idx >= 0) {
    post.likedBy.splice(idx, 1);
  } else {
    post.likedBy.push(uid);
  }
  post.likesCount = post.likedBy.length;
  await post.save();

  const delta = {
    postId: String(post._id),
    likedBy: post.likedBy,
    likesCount: post.likesCount,
    updatedAt: post.updatedAt.toISOString(),
  };

  await publishDeltaEvent(PUSHER_EVENTS.POST_LIKED, delta);
  res.json(delta);
});

postsRouter.post(
  '/:id/comments',
  requireFirebaseAuth,
  validateBody(CreateCommentSchema),
  async (req, res) => {
    const id = String(req.params.id ?? '');
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ error: 'INVALID_ID', message: 'Invalid post _id.' });
      return;
    }

    const post = await Post.findById(id);
    if (!post) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'Post not found.' });
      return;
    }

    const user = req.user!;
    post.comments.push({
      authorUid: user.uid,
      authorName: user.name,
      authorAvatar: user.picture,
      body: req.body.body,
    });
    await post.save();

    const newest = post.comments[post.comments.length - 1]!;
    const delta = {
      postId: String(post._id),
      comment: {
        _id: String(newest._id),
        authorUid: newest.authorUid,
        authorName: newest.authorName,
        authorAvatar: newest.authorAvatar ?? undefined,
        body: newest.body,
        createdAt: new Date(newest.createdAt ?? Date.now()).toISOString(),
      },
      updatedAt: post.updatedAt.toISOString(),
    };

    await publishDeltaEvent(PUSHER_EVENTS.POST_COMMENTED, delta);
    res.status(201).json(delta);
  }
);

postsRouter.delete('/:id', requireFirebaseAuth, async (req, res) => {
  const id = String(req.params.id ?? '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: 'INVALID_ID', message: 'Invalid post _id.' });
    return;
  }

  const post = await Post.findById(id);
  if (!post) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'Post not found.' });
    return;
  }
  if (post.authorUid !== req.user!.uid) {
    res.status(403).json({ error: 'FORBIDDEN', message: 'Only the author can delete this post.' });
    return;
  }

  await post.deleteOne();
  await publishDeltaEvent(PUSHER_EVENTS.POST_DELETED, { postId: id });
  res.status(200).json({ deleted: true, postId: id });
});
