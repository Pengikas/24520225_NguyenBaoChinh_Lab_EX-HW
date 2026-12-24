import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { env } from '../config/env.js';

export interface AuthenticatedUser {
  uid: string;
  name: string;
  email?: string;
  picture?: string;
  authProvider: 'firebase' | 'dev-bearer';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

let firebaseInitialized = false;

function initFirebaseAdminIfConfigured(): boolean {
  if (firebaseInitialized || getApps().length > 0) {
    firebaseInitialized = true;
    return true;
  }
  if (env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const serviceAccount = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON);
    initializeApp({ credential: cert(serviceAccount) });
    firebaseInitialized = true;
    return true;
  }
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    initializeApp();
    firebaseInitialized = true;
    return true;
  }
  return false;
}

/**
 * Dev-only HMAC Bearer Token (only enabled when NODE_ENV !== 'production' and ALLOW_DEV_BEARER_AUTH=true)
 * Enables local Bearer Token & HTTP 401 testing when no Firebase Service Account JSON is present.
 */
export function signDevBearerToken(payload: {
  uid: string;
  name: string;
  email: string;
  picture?: string;
}): string {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 6;
  const data = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.DEV_JWT_SECRET)
    .update(data)
    .digest('base64url');
  return `dev.${data}.${sig}`;
}

function verifyDevBearerToken(token: string): AuthenticatedUser | null {
  if (!token.startsWith('dev.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, data, sig] = parts;
  if (!data || !sig) return null;

  const expected = crypto
    .createHmac('sha256', env.DEV_JWT_SECRET)
    .update(data)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  const decoded = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as {
    uid: string;
    name: string;
    email?: string;
    picture?: string;
    exp: number;
  };
  if (decoded.exp < Math.floor(Date.now() / 1000)) return null;

  return {
    uid: decoded.uid,
    name: decoded.name,
    email: decoded.email,
    picture: decoded.picture,
    authProvider: 'dev-bearer',
  };
}

export async function requireFirebaseAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Missing or malformed Authorization: Bearer <Firebase ID Token> header.',
    });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Bearer token must not be empty.',
    });
    return;
  }

  if (initFirebaseAdminIfConfigured()) {
    try {
      const decoded = await getAuth().verifyIdToken(token);
      req.user = {
        uid: decoded.uid,
        name: decoded.name || decoded.email?.split('@')[0] || 'Evidence Reporter',
        email: decoded.email,
        picture: decoded.picture,
        authProvider: 'firebase',
      };
      next();
      return;
    } catch {
      if (!(env.NODE_ENV !== 'production' && env.ALLOW_DEV_BEARER_AUTH)) {
        res.status(401).json({
          error: 'INVALID_FIREBASE_TOKEN',
          message: 'Firebase ID token is invalid or expired.',
        });
        return;
      }
    }
  }

  if (env.NODE_ENV !== 'production' && env.ALLOW_DEV_BEARER_AUTH) {
    const devUser = verifyDevBearerToken(token);
    if (devUser) {
      req.user = devUser;
      next();
      return;
    }
  }

  res.status(401).json({
    error: 'UNAUTHORIZED',
    message: 'Invalid or expired Bearer token. Authentication required.',
  });
}

// Alias khớp chính xác tên hàm trong Homework 4 Code Contract (Part 2, Slide 30)
export const verifyFirebaseToken = requireFirebaseAuth;
