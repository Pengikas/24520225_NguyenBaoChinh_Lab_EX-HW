import { Router } from 'express';
import { CreateStorySchema, PUSHER_EVENTS, type StoryDTO } from '@justice/shared';
import { Story } from '../models/Story.js';
import { requireFirebaseAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { publishDeltaEvent } from '../services/realtime.js';

export const storiesRouter = Router();

function serializeStory(doc: InstanceType<typeof Story>): StoryDTO {
  const obj = doc.toObject();
  return {
    _id: String(obj._id),
    authorUid: obj.authorUid,
    authorName: obj.authorName,
    authorAvatar: obj.authorAvatar ?? undefined,
    title: obj.title,
    incidentLocation: obj.incidentLocation,
    mediaUrl: obj.mediaUrl,
    mediaAlt: obj.mediaAlt,
    severity: obj.severity as StoryDTO['severity'],
    clientMutationId: obj.clientMutationId ?? undefined,
    createdAt: new Date(obj.createdAt).toISOString(),
    updatedAt: new Date(obj.updatedAt).toISOString(),
  };
}

storiesRouter.get('/', async (_req, res) => {
  const stories = await Story.find().sort({ createdAt: -1 }).limit(20);
  res.json({ items: stories.map(serializeStory) });
});

storiesRouter.post(
  '/',
  requireFirebaseAuth,
  validateBody(CreateStorySchema),
  async (req, res) => {
    const user = req.user!;
    const created = await Story.create({
      ...req.body,
      authorUid: user.uid,
      authorName: user.name,
      authorAvatar: user.picture,
    });

    const dto = serializeStory(created);
    await publishDeltaEvent(PUSHER_EVENTS.STORY_CREATED, dto);
    res.status(201).json(dto);
  }
);
