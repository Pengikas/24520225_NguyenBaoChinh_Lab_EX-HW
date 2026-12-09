import admin from 'firebase-admin';

function ensureFirebaseAdmin() {
  if (admin.apps.length > 0) return admin.app();
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }
  return admin.initializeApp({
    credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
  });
}

export async function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Missing or malformed Authorization Bearer token.',
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Bearer token is empty.',
    });
  }

  try {
    const app = ensureFirebaseAdmin();
    if (!app) {
      return res.status(401).json({
        error: 'AUTH_NOT_CONFIGURED',
        message: 'Firebase Admin credentials are missing on server.',
      });
    }
    const decoded = await admin.auth(app).verifyIdToken(token);
    req.user = {
      uid: decoded.uid,
      name: decoded.name || decoded.email || 'Verified User',
      email: decoded.email || '',
      picture: decoded.picture || '',
    };
    return next();
  } catch {
    return res.status(401).json({
      error: 'INVALID_FIREBASE_TOKEN',
      message: 'Firebase ID token is invalid or expired.',
    });
  }
}
