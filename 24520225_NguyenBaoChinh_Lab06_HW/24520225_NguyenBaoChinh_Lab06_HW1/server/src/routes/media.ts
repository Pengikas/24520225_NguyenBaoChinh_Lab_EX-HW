import fs from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { MediaSignRequestSchema, MAX_MEDIA_SIZE_BYTES } from '@justice/shared';
import { requireFirebaseAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createSignedMediaUpload, verifyLocalSignedUpload } from '../services/mediaSigner.js';
import { env } from '../config/env.js';

export const mediaRouter = Router();

const UPLOADS_ROOT = path.resolve(import.meta.dirname, '../../uploads');

mediaRouter.post(
  '/sign',
  requireFirebaseAuth,
  validateBody(MediaSignRequestSchema),
  async (req, res) => {
    const signed = await createSignedMediaUpload(req.body, req.user!.uid);
    res.status(200).json(signed);
  }
);

const uploadMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MEDIA_SIZE_BYTES },
});

mediaRouter.post('/direct-upload', uploadMemory.single('file'), async (req, res) => {
  const { objectKey, contentType, timestamp, expiresAtUnix, uid, signature } =
    req.body as Record<string, string>;

  if (
    !req.file ||
    !objectKey ||
    !contentType ||
    !timestamp ||
    !expiresAtUnix ||
    !uid ||
    !signature
  ) {
    res.status(400).json({ error: 'INVALID_UPLOAD_PAYLOAD', message: 'Missing signed fields or file.' });
    return;
  }

  const valid = verifyLocalSignedUpload({
    objectKey,
    contentType,
    timestamp,
    expiresAtUnix,
    uid,
    signature,
  });

  if (!valid) {
    res.status(403).json({
      error: 'INVALID_OR_EXPIRED_SIGNATURE',
      message: 'Signed upload URL/parameters are invalid or expired.',
    });
    return;
  }

  const safeRelPath = path.normalize(objectKey).replace(/^(\.\.(\/|\\|$))+/, '');
  const destPath = path.join(UPLOADS_ROOT, safeRelPath);
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await fs.writeFile(destPath, req.file.buffer);

  const publicUrl = `${env.PUBLIC_SERVER_URL.replace(/\/$/, '')}/uploads/${safeRelPath}`;
  res.status(201).json({ secure_url: publicUrl, publicUrl, objectKey: safeRelPath });
});
