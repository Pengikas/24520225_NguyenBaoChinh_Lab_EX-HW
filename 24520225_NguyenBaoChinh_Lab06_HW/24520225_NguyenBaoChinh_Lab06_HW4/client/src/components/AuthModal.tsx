import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { AuthFormSchema, DevSignInSchema } from '@justice/shared';
import { loginWithEmail, loginWithGoogle, registerWithEmail } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';

interface AuthModalProps {
  onClose: () => void;
}

export function AuthModal({ onClose }: AuthModalProps) {
  const { isFirebaseConfigured, signInDevBearer } = useAuth();
  const [displayName, setDisplayName] = useState('Nguyen Bao Chinh');
  const [email, setEmail] = useState('24520225@gm.uit.edu.vn');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFirebaseSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = AuthFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid credentials');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (isRegister) {
        await registerWithEmail(displayName || 'Reporter', parsed.data.email, parsed.data.password);
      } else {
        await loginWithEmail(parsed.data.email, parsed.data.password);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Firebase login failed');
    } finally {
      setBusy(false);
    }
  };

  const handleDevSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = DevSignInSchema.safeParse({ displayName, email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid input');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signInDevBearer(parsed.data.displayName, parsed.data.email);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="stories-header">
          <h2 id="auth-modal-title" style={{ margin: 0, fontSize: '1.15rem' }}>
            Sign In (Bearer Token Auth)
          </h2>
          <button type="button" className="btn" aria-label="Close sign in dialog" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        )}

        {isFirebaseConfigured ? (
          <form onSubmit={(e) => void handleFirebaseSubmit(e)} noValidate>
            {isRegister && (
              <div className="field">
                <label htmlFor="auth-name">Display Name</label>
                <input
                  id="auth-name"
                  className="input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
            )}
            <div className="field">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <button type="submit" className="btn btn--primary" disabled={busy}>
                {isRegister ? 'Create Firebase Account' : 'Sign In with Firebase'}
              </button>
              <button
                type="button"
                className="btn"
                disabled={busy}
                onClick={async () => {
                  try {
                    await loginWithGoogle();
                    onClose();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'Google Sign-In failed');
                  }
                }}
              >
                Continue with Google
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setIsRegister((v) => !v)}
              >
                {isRegister ? 'Have an account?' : 'Need an account?'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={(e) => void handleDevSubmit(e)} noValidate>
            <p className="alert alert--info" style={{ fontSize: '0.85rem' }}>
              Firebase Web env vars chưa cấu hình — đang dùng <strong>Local Bearer Auth</strong> để
              nhận token hợp lệ cho tất cả mutation API (vẫn chặn 401 khi không có token).
            </p>
            <div className="field">
              <label htmlFor="dev-name">Display Name</label>
              <input
                id="dev-name"
                className="input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="dev-email">Email</label>
              <input
                id="dev-email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn--primary" disabled={busy}>
              Obtain Bearer Token & Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
