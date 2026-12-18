import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import {
  signInSchema,
  signUpSchema,
  type SignInPayload,
  type SignUpPayload,
} from '../schemas/auth.schema';

export type AuthModalMode = 'signin' | 'signup';

interface AuthModalProps {
  isOpen: boolean;
  mode: AuthModalMode;
  onClose: () => void;
  onSignIn: (payload: SignInPayload) => Promise<void>;
  onSignUp: (payload: SignUpPayload) => Promise<void>;
}

export function AuthModal({
  isOpen,
  mode,
  onClose,
  onSignIn,
  onSignUp,
}: AuthModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const usernameId = useId();
  const emailId = useId();
  const passwordId = useId();

  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (mode === 'signup') {
      const parsed = signUpSchema.safeParse({ username, email, password });
      if (!parsed.success) {
        setErrorMessage(parsed.error.issues[0]?.message ?? 'Dữ liệu đăng ký không hợp lệ');
        return;
      }

      try {
        setSubmitting(true);
        await onSignUp(parsed.data);
        setUsername('');
        setEmail('');
        setPassword('');
        onClose();
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Đăng ký thất bại');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? 'Dữ liệu đăng nhập không hợp lệ');
      return;
    }

    try {
      setSubmitting(true);
      await onSignIn(parsed.data);
      setEmail('');
      setPassword('');
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="auth-dialog"
      aria-labelledby="auth-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="auth-dialog__header">
        <h2 id="auth-dialog-title">
          {mode === 'signup' ? 'Sign Up' : 'Sign In'}
        </h2>
        <button type="button" onClick={onClose} aria-label="Close dialog">
          ✕
        </button>
      </div>

      <form className="auth-dialog__form" onSubmit={handleSubmit} noValidate>
        {mode === 'signup' && (
          <div className="form-field">
            <label htmlFor={usernameId}>Username</label>
            <input
              id={usernameId}
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>
        )}

        <div className="form-field">
          <label htmlFor={emailId}>Email</label>
          <input
            id={emailId}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor={passwordId}>Password</label>
          <input
            id={passwordId}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            required
          />
        </div>

        {errorMessage && (
          <p role="alert" className="form-error">
            {errorMessage}
          </p>
        )}

        <div className="auth-dialog__actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" disabled={submitting}>
            {submitting
              ? 'Processing...'
              : mode === 'signup'
                ? 'Create Account'
                : 'Sign In'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
