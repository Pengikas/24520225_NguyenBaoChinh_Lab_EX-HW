import { useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../config/firebase';
import type { AuthUser, SignInPayload, SignUpPayload } from '../schemas/auth.schema';

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // FIX Keystroke Auth Storm: Do NOT pass [user, username] into the dependency array!
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      if (authUser) {
        setUser({
          uid: authUser.uid,
          email: authUser.email,
          displayName: authUser.displayName,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const signUp = async ({ username, email, password }: SignUpPayload): Promise<void> => {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: username });
    setUser({
      uid: credential.user.uid,
      email: credential.user.email,
      displayName: username,
    });
  };

  const signIn = async ({ email, password }: SignInPayload): Promise<void> => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const logOut = async (): Promise<void> => {
    await signOut(auth);
  };

  return { user, loading, signUp, signIn, logOut };
}
