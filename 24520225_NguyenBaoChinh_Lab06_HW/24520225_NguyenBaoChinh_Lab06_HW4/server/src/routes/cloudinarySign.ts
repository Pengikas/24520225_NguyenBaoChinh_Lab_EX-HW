import { Router, type Request, type Response } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { verifyFirebaseToken } from '../middleware/auth.js';
import { env } from '../config/env.js';

const router = Router();
const STRICT_EPHEMERAL_TTL_SECONDS = 3600; // 1-Hour TTL chống URL replay

// POST /sign-cloudinary with Zero-Trust Token Guard (HTTP 401) & 1-Hour TTL
router.post('/sign-cloudinary', verifyFirebaseToken, (_req: Request, res: Response) => {
  const timestamp = Math.round(Date.now() / 1000);
  const folder = 'evidence-feed';
  const apiSecret =
    process.env.CLOUDINARY_API_SECRET || env.CLOUDINARY_API_SECRET || env.LOCAL_SIGNING_SECRET;

  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    apiSecret
  );

  res.status(200).json({
    signature,
    timestamp,
    folder,
    apiKey: process.env.CLOUDINARY_API_KEY || env.CLOUDINARY_API_KEY || 'local-dev-cloudinary-key',
    cloudName:
      process.env.CLOUDINARY_CLOUD_NAME || env.CLOUDINARY_CLOUD_NAME || 'local-evidence-cloud',
    ttl: STRICT_EPHEMERAL_TTL_SECONDS,
    expiresAt: new Date((timestamp + STRICT_EPHEMERAL_TTL_SECONDS) * 1000).toISOString(),
  });
});

export default router;
