import { useState } from 'react';
import { AuthModal, type AuthModalMode } from './components/AuthModal';
import { PostCard } from './components/PostCard';
import { PostComposer } from './components/PostComposer';
import { useAuth } from './hooks/useAuth';
import { usePostsFeed } from './hooks/usePostsFeed';

export default function App() {
  const { user, loading: authLoading, signIn, signUp, logOut } = useAuth();
  const { posts, loading: feedLoading, error: feedError, mergeDeltaPost } = usePostsFeed();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<AuthModalMode>('signin');

  const openModal = (mode: AuthModalMode) => {
    setModalMode(mode);
    setIsModalOpen(true);
  };

  return (
    <div className="app">
      <header className="app__header">
        <h1>Social Feed</h1>

        <nav className="app__nav" aria-label="Authentication controls">
          {authLoading ? (
            <span>Checking session...</span>
          ) : user ? (
            <>
              <span>Hello, {user.displayName ?? user.email}</span>
              <button type="button" onClick={() => void logOut()}>
                Log Out
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => openModal('signin')}>
                Sign In
              </button>
              <button type="button" onClick={() => openModal('signup')}>
                Sign Up
              </button>
            </>
          )}
        </nav>
      </header>

      <main className="app__main">
        {user ? (
          <PostComposer
            username={user.displayName ?? user.email ?? 'Anonymous'}
            onPostCreated={mergeDeltaPost}
          />
        ) : (
          <p className="app__notice">Sign in to create a new post.</p>
        )}

        <section aria-label="Posts feed" className="feed">
          {feedLoading && <p>Loading posts...</p>}
          {feedError && (
            <p role="alert" className="form-error">
              {feedError}
            </p>
          )}
          {!feedLoading && posts.length === 0 && <p>No posts yet.</p>}

          {/* Stable React reconciliation key={post._id} */}
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </section>
      </main>

      <AuthModal
        isOpen={isModalOpen}
        mode={modalMode}
        onClose={() => setIsModalOpen(false)}
        onSignIn={signIn}
        onSignUp={signUp}
      />
    </div>
  );
}
