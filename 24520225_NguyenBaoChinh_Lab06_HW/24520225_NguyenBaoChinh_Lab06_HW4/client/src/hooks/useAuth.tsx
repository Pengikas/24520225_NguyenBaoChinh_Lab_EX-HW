import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  firebaseAuth,
  isFirebaseConfigured,
  logoutFirebase,
} from '../lib/firebase';
import { requestDevBearerToken } from '../lib/api';

export interface AuthUser {
  uid: string;
  name: string;
  email?: string;
  authProvider: 'firebase' | 'dev-bearer';
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isFirebaseConfigured: boolean;
  getBearerToken: () => Promise<string | null>;
  signInDevBearer: (displayName: string, email: string) => Promise<void>;
  signOutUser: () => Promise<void>;
}

const DEV_STORAGE_KEY = 'justice_dev_bearer_session';
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = sessionStorage.getItem(DEV_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as { token: string; user: AuthUser };
        setDevToken(parsed.token);
        setUser(parsed.user);
      } catch {
        sessionStorage.removeItem(DEV_STORAGE_KEY);
      }
    }

    if (!firebaseAuth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, (fbUser) => {
      if (fbUser) {
        setUser({
          uid: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Evidence Reporter',
          email: fbUser.email ?? undefined,
          authProvider: 'firebase',
        });
      } else if (!sessionStorage.getItem(DEV_STORAGE_KEY)) {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getBearerToken = useCallback(async (): Promise<string | null> => {
    if (firebaseAuth?.currentUser) {
      return firebaseAuth.currentUser.getIdToken();
    }
    return devToken;
  }, [devToken]);

  const signInDevBearer = useCallback(async (displayName: string, email: string) => {
    const result = await requestDevBearerToken({ displayName, email });
    sessionStorage.setItem(DEV_STORAGE_KEY, JSON.stringify(result));
    setDevToken(result.token);
    setUser(result.user);
  }, []);

  const signOutUser = useCallback(async () => {
    sessionStorage.removeItem(DEV_STORAGE_KEY);
    setDevToken(null);
    await logoutFirebase();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isFirebaseConfigured,
        getBearerToken,
        signInDevBearer,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
