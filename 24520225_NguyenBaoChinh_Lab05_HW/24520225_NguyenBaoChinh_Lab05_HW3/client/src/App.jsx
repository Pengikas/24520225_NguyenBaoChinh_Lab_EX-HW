import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, signInWithGoogle, signOutUser } from './lib/firebase.js';
import { usePusherRoom } from './hooks/usePusherRoom.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

const ROOMS = [
  {
    id: 'community-appeal-hub',
    name: 'Community Appeal Hub',
    subtitle: '#JusticeForHimassTanVuu • Evidence Verification',
  },
  {
    id: 'hen-ho-nhung-khong-yeu',
    name: 'Hen Ho Nhung Khong Yeu',
    subtitle: 'Khiem & Huong Giang • Tactical Room',
  },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [activeRoom, setActiveRoom] = useState(ROOMS[0].id);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState('');

  // Listen to Firebase v10+ authentication state changes
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => setUser(currentUser));
    return () => unsub();
  }, []);

  // Load message history for the active room (with AbortController cleanup)
  useEffect(() => {
    const controller = new AbortController();
    setMessages([]);
    fetch(`${API_BASE}/api/v2/rooms/${activeRoom}/messages`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((data) => setMessages(data.messages || []))
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('Could not load room messages.');
      });
    return () => controller.abort();
  }, [activeRoom]);

  // Leak-free Singleton Pusher subscription (single persistent WebSocket)
  const handleIncoming = useCallback((incoming) => {
    setMessages((prev) =>
      prev.some((m) => m._id === incoming._id) ? prev : [...prev, incoming]
    );
  }, []);

  usePusherRoom(activeRoom, handleIncoming);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    if (!user) {
      setStatus('Please sign in with Google before sending messages.');
      return;
    }

    try {
      const idToken = await user.getIdToken();
      const res = await fetch(`${API_BASE}/api/v2/rooms/${activeRoom}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ text: draft.trim() }),
      });

      if (res.status === 401) {
        setStatus('HTTP 401: Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) throw new Error('Failed to send');

      const data = await res.json();
      handleIncoming(data.message);
      setDraft('');
      setStatus('');
    } catch {
      setStatus('Network error while sending message.');
    }
  };

  const currentRoomObj = ROOMS.find((r) => r.id === activeRoom);

  return (
    <div className="chat-shell">
      <aside
        id="rooms-drawer"
        className="room-sidebar"
        data-open={drawerOpen}
        aria-label="Chat rooms"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1rem' }}>Tactical Rooms</h2>
          <button
            type="button"
            className="drawer-toggle"
            aria-label="Close rooms drawer"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(false)}
          >
            ✕
          </button>
        </div>

        <nav aria-label="Room selection">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {ROOMS.map((room) => (
              <button
                key={room.id}
                type="button"
                className="room-btn"
                aria-current={activeRoom === room.id ? 'page' : undefined}
                onClick={() => {
                  setActiveRoom(room.id);
                  setDrawerOpen(false);
                }}
              >
                <strong>{room.name}</strong>
                <span className="room-subtitle">{room.subtitle}</span>
              </button>
            ))}
          </div>
        </nav>
      </aside>

      <main className="chat-main">
        <header className="chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="drawer-toggle"
              aria-controls="rooms-drawer"
              aria-expanded={drawerOpen}
              aria-label="Toggle rooms navigation"
              onClick={() => setDrawerOpen((v) => !v)}
            >
              ☰ Rooms
            </button>
            <div>
              <h1 style={{ fontSize: '1.05rem' }}>{currentRoomObj?.name}</h1>
              <p style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>{currentRoomObj?.subtitle}</p>
            </div>
          </div>

          {user ? (
            <button type="button" className="auth-btn" onClick={signOutUser}>
              Sign Out ({user.displayName?.split(' ')[0]})
            </button>
          ) : (
            <button type="button" className="auth-btn" onClick={signInWithGoogle}>
              Sign In with Google
            </button>
          )}
        </header>

        <section className="messages-list" aria-live="polite" aria-label="Room messages">
          {messages.length === 0 ? (
            <p style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>
              No messages in this room yet. Sign in to start the discussion.
            </p>
          ) : (
            messages.map((msg) => {
              const isOwn = user && msg.senderUid === user.uid;
              return (
                <article
                  key={msg._id}
                  className={`bubble ${isOwn ? 'bubble-own' : ''}`}
                >
                  <span className="bubble-meta">{msg.senderName}</span>
                  <p>{msg.text}</p>
                </article>
              );
            })
          )}
        </section>

        {status && (
          <p role="status" style={{ padding: '0.35rem 1rem', fontSize: '0.82rem', color: '#fbbf24' }}>
            {status}
          </p>
        )}

        <form className="composer" onSubmit={handleSend}>
          <label htmlFor="chat-message-input" className="sr-only">
            Message text
          </label>
          <input
            id="chat-message-input"
            className="composer-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={user ? `Message #${currentRoomObj?.name}...` : 'Sign in with Google to send messages'}
          />
          <button type="submit" className="send-btn">
            Send
          </button>
        </form>
      </main>
    </div>
  );
}
