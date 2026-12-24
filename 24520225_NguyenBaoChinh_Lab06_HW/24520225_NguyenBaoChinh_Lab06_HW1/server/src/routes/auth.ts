import crypto from 'node:crypto';
import { Router } from 'express';
import { DevSignInSchema } from '@justice/shared';
import { requireFirebaseAuth, signDevBearerToken } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { env } from '../config/env.js';

export const authRouter = Router();

authRouter.get('/me', requireFirebaseAuth, (req, res) => {
  res.json({ user: req.user });
});

authRouter.post('/dev-token', validateBody(DevSignInSchema), (req, res) => {
  if (env.NODE_ENV === 'production' || !env.ALLOW_DEV_BEARER_AUTH) {
    res.status(403).json({
      error: 'DEV_AUTH_DISABLED',
      message: 'Dev Bearer token issuance is disabled in production.',
    });
    return;
  }

  const { displayName, email } = req.body as { displayName: string; email: string };
  const uid = `dev_${crypto.createHash('sha1').update(email.toLowerCase()).digest('hex').slice(0, 12)}`;
  const token = signDevBearerToken({ uid, name: displayName, email });
  res.json({
    token,
    user: { uid, name: displayName, email, authProvider: 'dev-bearer' },
  });
});
