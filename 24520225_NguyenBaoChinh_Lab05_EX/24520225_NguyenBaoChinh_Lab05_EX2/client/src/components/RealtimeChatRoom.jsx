import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, loginWithGoogle, logoutUser } from '../lib/firebase';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom';
import './RealtimeChatRoom.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const ROOMS = ['himass-audit', 'tanvuu-audit', 'general'];

export default function RealtimeChatRoom() {
  const [user, setUser] = useState(null);
  const [roomId, setRoomId] = useState('himass-audit');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Tải lịch sử tin nhắn khi đổi phòng
  useEffect(() => {
    let isCancelled = false;
    setMessages([]);
    setError('');

    async function loadHistory() {
      try {
        const res = await fetch(`${API_BASE}/api/v2/rooms/${roomId}/messages`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!isCancelled) setMessages(data);
      } catch (err) {
        if (!isCancelled) setError(`Failed to load room history: ${err.message}`);
      }
    }

    loadHistory();
    return () => {
      isCancelled = true;
    };
  }, [roomId]);

  // Nhận tin nhắn realtime từ Pusher (khử trùng lặp theo _id)
  const handleIncomingMessage = useCallback((incoming) => {
    setMessages((prev) =>
      prev.some((m) => m._id === incoming._id) ? prev : [...prev, incoming]
    );
  }, []);

  useRealtimeRoom(roomId, handleIncomingMessage);

  const handleLogin = async () => {
    setError('');
    setIsSigningIn(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(`Google sign-in failed: ${err.message}`);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    setError('');
    try {
      await logoutUser();
    } catch (err) {
      setError(`Sign out failed: ${err.message}`);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !user) return;

    setError('');
    try {
      const idToken = await user.getIdToken();
      const res = await fetch(`${API_BASE}/api/v2/rooms/${roomId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ text: trimmed }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      const created = await res.json();
      handleIncomingMessage(created);
      setText('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="chat-shell">
      <header className="chat-header">
        <div>
          <h2>Real-Time Evidence Room — #{roomId}</h2>
          <p>Zero WebSocket Leak (`[roomId]` strict) • Firebase v10+ Modular Auth</p>
        </div>
        <div className="chat-auth">
          {user ? (
            <>
              <span className="chat-user-pill">{user.displayName || user.email}</span>
              <button type="button" className="chat-btn" onClick={handleLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <button
              type="button"
              className="chat-btn chat-btn-primary"
              onClick={handleLogin}
              disabled={isSigningIn}
            >
              {isSigningIn ? 'Signing in...' : 'Sign in with Google'}
            </button>
          )}
        </div>
      </header>

      <nav className="chat-rooms" aria-label="Chat Rooms">
        {ROOMS.map((r) => (
          <button
            key={r}
            type="button"
            className={`chat-btn ${roomId === r ? 'active' : ''}`}
            onClick={() => setRoomId(r)}
          >
            #{r}
          </button>
        ))}
      </nav>

      {error && (
        <div className="chat-error" role="alert">
          {error}
        </div>
      )}

      <div className="chat-messages" aria-live="polite">
        {messages.length === 0 ? (
          <p className="chat-empty">No messages in #{roomId} yet.</p>
        ) : (
          messages.map((msg) => (
            <article key={msg._id} className="chat-bubble">
              <div className="chat-bubble-meta">
                <strong>{msg.senderName}</strong>
                <span>{msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString() : ''}</span>
              </div>
              <p>{msg.text}</p>
            </article>
          ))
        )}
      </div>

      <form className="chat-form" onSubmit={handleSend}>
        <input
          type="text"
          className="chat-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={user ? `Message #${roomId}...` : 'Sign in with Google to send messages...'}
          disabled={!user}
        />
        <button type="submit" className="chat-btn chat-btn-primary" disabled={!user || !text.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
