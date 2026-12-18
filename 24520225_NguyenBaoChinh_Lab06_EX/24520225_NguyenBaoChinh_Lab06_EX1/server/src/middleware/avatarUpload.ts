import multer from 'multer';
import type { NextFunction, Request, Response } from 'express';
import { MAX_MEDIA_FILE_SIZE, type AllowedImageMime } from '../config/storage.js';

export const avatarMemoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_MEDIA_FILE_SIZE, // <= 5MB
    files: 1,
  },
});

/**
 * Validate binary magic bytes to block executables (.exe/.sh/.js) disguised with image extensions:
 * - JPEG: FF D8 FF
 * - PNG : 89 50 4E 47 0D 0A 1A 0A
 * - WebP: 52 49 46 46 ("RIFF") ... 57 45 42 50 ("WEBP")
 */
export function detectImageMagicBytes(buffer: Buffer): AllowedImageMime | null {
  if (buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  const riff = buffer.subarray(0, 4).toString('ascii');
  const webp = buffer.subarray(8, 12).toString('ascii');
  if (riff === 'RIFF' && webp === 'WEBP') {
    return 'image/webp';
  }

  return null;
}

export function validateAvatarMagicBytes(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'Missing avatar file' });
    return;
  }

  const detectedMime = detectImageMagicBytes(file.buffer);
  if (!detectedMime) {
    res.status(400).json({
      error: 'Invalid binary magic bytes. Only genuine JPEG, PNG, or WebP images are permitted.',
    });
    return;
  }

  next();
}
