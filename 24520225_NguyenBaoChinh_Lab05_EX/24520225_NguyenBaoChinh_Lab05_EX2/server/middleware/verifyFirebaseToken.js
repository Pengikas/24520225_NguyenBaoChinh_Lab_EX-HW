import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

if (getApps().length === 0) {
  if (process.env.FIREBASE_AUTH_EMULATOR_HOST) {
    initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID || 'demo-lab05-ex2',
    });
  } else {
    initializeApp({
      credential: applicationDefault(),
    });
  }
}

export async function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization Bearer token' });
  }
  const idToken = authHeader.slice(7).trim();
  try {
    const decoded = await getAuth().verifyIdToken(idToken);
    req.user = {
      uid: decoded.uid,
      name: decoded.name || decoded.email || 'Authenticated User',
      role: decoded.role || 'user',
    };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired Firebase ID token' });
  }
}
