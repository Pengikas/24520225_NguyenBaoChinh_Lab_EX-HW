import { Router, type Response } from 'express';
import { z } from 'zod';
import {
  ALLOWED_IMAGE_MIMES,
  MAX_MEDIA_FILE_SIZE,
  createPresignedUploadUrl,
} from '../config/storage.js';
import { requireFirebaseAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import {
  avatarMemoryUpload,
  validateAvatarMagicBytes,
} from '../middleware/avatarUpload.js';

export const mediaRouter = Router();

const signRequestSchema = z.object({
  contentType: z.enum(ALLOWED_IMAGE_MIMES),
  byteSize: z.number().int().positive().max(MAX_MEDIA_FILE_SIZE),
});

// Direct-Upload Step 1: Issue a short-lived Presigned PUT URL (<= 300s)
mediaRouter.post(
  '/sign',
  requireFirebaseAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    const parsed = signRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid media metadata (allowed: image/jpeg, image/png, image/webp; max 5MB)',
        details: parsed.error.flatten(),
      });
      return;
    }

    const signed = await createPresignedUploadUrl(
      req.user!.uid,
      parsed.data.contentType,
      parsed.data.byteSize
    );

    res.status(200).json(signed);
  }
);

// Small avatar in-memory proxy endpoint using Multer >= 2.3.0 + Magic Bytes
mediaRouter.post(
  '/avatar',
  requireFirebaseAuth,
  avatarMemoryUpload.single('avatar'),
  validateAvatarMagicBytes,
  async (req: AuthenticatedRequest, res: Response) => {
    res.status(200).json({
      message: 'Avatar verified by Multer >= 2.3.0 and binary magic bytes',
      size: req.file!.size,
      authorUid: req.user!.uid,
    });
  }
);
