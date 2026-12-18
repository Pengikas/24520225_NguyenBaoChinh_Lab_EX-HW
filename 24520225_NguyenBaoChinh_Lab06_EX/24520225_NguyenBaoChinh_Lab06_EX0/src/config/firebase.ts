import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { z } from 'zod';

const firebaseEnvSchema = z.object({
  VITE_FIREBASE_API_KEY: z.string().min(1, 'Missing VITE_FIREBASE_API_KEY'),
  VITE_FIREBASE_AUTH_DOMAIN: z.string().min(1, 'Missing VITE_FIREBASE_AUTH_DOMAIN'),
  VITE_FIREBASE_PROJECT_ID: z.string().min(1, 'Missing VITE_FIREBASE_PROJECT_ID'),
  VITE_FIREBASE_STORAGE_BUCKET: z.string().min(1, 'Missing VITE_FIREBASE_STORAGE_BUCKET'),
  VITE_FIREBASE_MESSAGING_SENDER_ID: z.string().min(1, 'Missing VITE_FIREBASE_MESSAGING_SENDER_ID'),
  VITE_FIREBASE_APP_ID: z.string().min(1, 'Missing VITE_FIREBASE_APP_ID'),
});

const parsedEnv = firebaseEnvSchema.safeParse(import.meta.env);

const firebaseConfig: FirebaseOptions = parsedEnv.success
  ? {
      apiKey: parsedEnv.data.VITE_FIREBASE_API_KEY,
      authDomain: parsedEnv.data.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: parsedEnv.data.VITE_FIREBASE_PROJECT_ID,
      storageBucket: parsedEnv.data.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: parsedEnv.data.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: parsedEnv.data.VITE_FIREBASE_APP_ID,
    }
  : {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
      appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
    };

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
