import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  type Auth,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  authInstance = getAuth(app);
}

export const firebaseAuth = authInstance;

export async function loginWithGoogle(): Promise<void> {
  if (!authInstance) throw new Error('Firebase Web SDK is not configured in .env');
  const provider = new GoogleAuthProvider();
  await signInWithPopup(authInstance, provider);
}

export async function loginWithEmail(email: string, password: string): Promise<void> {
  if (!authInstance) throw new Error('Firebase Web SDK is not configured in .env');
  await signInWithEmailAndPassword(authInstance, email, password);
}

export async function registerWithEmail(
  displayName: string,
  email: string,
  password: string
): Promise<void> {
  if (!authInstance) throw new Error('Firebase Web SDK is not configured in .env');
  const cred = await createUserWithEmailAndPassword(authInstance, email, password);
  await updateProfile(cred.user, { displayName });
}

export async function logoutFirebase(): Promise<void> {
  if (authInstance) {
    await signOut(authInstance);
  }
}
