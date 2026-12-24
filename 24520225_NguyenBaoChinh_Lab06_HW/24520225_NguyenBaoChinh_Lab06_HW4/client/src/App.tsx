import { useEffect, useMemo, useState, useCallback } from 'react';
import { ShieldCheck, Radio, LogIn, LogOut, ShieldAlert } from 'lucide-react';
import type {
  PostDTO,
  StoryDTO,
  PostLikedDelta,
  PostCommentedDelta,
  PostDeletedDelta,
} from '@justice/shared';
import { useAuth } from './hooks/useAuth';
import { usePusherFeedSync } from './hooks/usePusherFeedSync';
import {
  fetchPosts,
  fetchStories,
  signMediaUpload,
  uploadMediaWithProgress,
  createPost,
  toggleLikePost,
  createComment,
  deletePost,
  createStory,
  signCloudinaryUpload,
  type CloudinarySignContractResponse,
  ApiHttpError,
} from './lib/api';
import { StoriesCarousel } from './components/StoriesCarousel';
import { PostComposer, type ComposerSubmitPayload } from './components/PostComposer';
import { PostCard, type OptimisticPost } from './components/PostCard';
import { EvidencePostCard } from './components/EvidencePostCard';
import { AuthModal } from './components/AuthModal';
import { AddStoryModal } from './components/AddStoryModal';

export function App() {
  const { user, getBearerToken, signOutUser } = useAuth();
  const [posts, setPosts] = useState<OptimisticPost[]>([]);
  const [stories, setStories] = useState<StoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showStoryModal, setShowStoryModal] = useState(false);
  const [guard401Result, setGuard401Result] = useState<string | null>(null);
  const [cloudinaryContract, setCloudinaryContract] =
    useState<CloudinarySignContractResponse | null>(null);
  const [useContractCard, setUseContractCard] = useState(false);

  useEffect(() => {
    Promise.all([fetchPosts(), fetchStories()])
      .then(([initialPosts, initialStories]) => {
        setPosts(initialPosts);
        setStories(initialStories);
      })
      .catch((err) => {
        setBannerError(err instanceof Error ? err.message : 'Failed to load feed');
      })
      .finally(() => setLoading(false));
  }, []);

  // Pusher delta-sync + duplicate prevention (by _id and clientMutationId)
  const pusherHandlers = useMemo(
    () => ({
      onPostCreated: (incoming: PostDTO) => {
        setPosts((prev) => {
          const exists = prev.some(
            (p) =>
              p._id === incoming._id ||
              (incoming.clientMutationId && p.clientMutationId === incoming.clientMutationId)
          );
          if (exists) {
            return prev.map((p) =>
              p._id === incoming._id ||
              (incoming.clientMutationId && p.clientMutationId === incoming.clientMutationId)
                ? { ...incoming, optimistic: false }
                : p
            );
          }
          return [incoming, ...prev];
        });
      },
      onPostLiked: (delta: PostLikedDelta) => {
        setPosts((prev) =>
          prev.map((p) =>
            p._id === delta.postId
              ? { ...p, likedBy: delta.likedBy, likesCount: delta.likesCount, updatedAt: delta.updatedAt }
              : p
          )
        );
      },
      onPostCommented: (delta: PostCommentedDelta) => {
        setPosts((prev) =>
          prev.map((p) => {
            if (p._id !== delta.postId) return p;
            if (p.comments.some((c) => c._id === delta.comment._id)) return p;
            return { ...p, comments: [...p.comments, delta.comment], updatedAt: delta.updatedAt };
          })
        );
      },
      onPostDeleted: (delta: PostDeletedDelta) => {
        setPosts((prev) => prev.filter((p) => p._id !== delta.postId));
      },
      onStoryCreated: (incoming: StoryDTO) => {
        setStories((prev) => {
          if (prev.some((s) => s._id === incoming._id)) return prev;
          return [incoming, ...prev];
        });
      },
    }),
    []
  );

  const { connectionState } = usePusherFeedSync(pusherHandlers);

  const handleTest401Guard = async () => {
    try {
      await signMediaUpload(
        { filename: 'probe.jpg', contentType: 'image/jpeg', sizeBytes: 1024, folder: 'posts' },
        null
      );
      setGuard401Result('Unexpected 200');
    } catch (err) {
      if (err instanceof ApiHttpError) {
        setGuard401Result(`HTTP ${err.status} Rejected: ${err.message}`);
      } else {
        setGuard401Result('Request failed');
      }
    }
  };

  const handleSignCloudinaryContract = async () => {
    setGuard401Result(null);
    setCloudinaryContract(null);
    const token = await getBearerToken();
    try {
      const signed = await signCloudinaryUpload(token);
      setCloudinaryContract(signed);
    } catch (err) {
      if (err instanceof ApiHttpError) {
        setGuard401Result(`POST /sign-cloudinary -> HTTP ${err.status} Rejected: ${err.message}`);
      } else {
        setGuard401Result('POST /sign-cloudinary request failed');
      }
    }
  };

  const handleSubmitPost = useCallback(
    async (payload: ComposerSubmitPayload) => {
      setBannerError(null);
      const token = await getBearerToken();
      if (!token || !user) {
        setShowAuthModal(true);
        throw new Error('Authentication required (HTTP 401). Please sign in first.');
      }

      const clientMutationId = `mut_${crypto.randomUUID()}`;
      const localPreview = URL.createObjectURL(payload.file);
      const nowIso = new Date().toISOString();

      const optimisticPost: OptimisticPost = {
        _id: clientMutationId,
        clientMutationId,
        authorUid: user.uid,
        authorName: user.name,
        authorEmail: user.email,
        caption: payload.caption,
        category: payload.category,
        location: payload.location,
        tags: payload.tags,
        mediaUrl: localPreview,
        mediaType: payload.file.type.startsWith('video/') ? 'video' : 'image',
        mediaAlt: payload.mediaAlt,
        likedBy: [],
        likesCount: 0,
        comments: [],
        verifiedEvidence: false,
        createdAt: nowIso,
        updatedAt: nowIso,
        optimistic: true,
        uploadProgress: 5,
      };

      setPosts((prev) => [optimisticPost, ...prev]);
      setUploadProgress(5);

      try {
        const signed = await signMediaUpload(
          {
            filename: payload.file.name,
            contentType: payload.file.type as Parameters<typeof signMediaUpload>[0]['contentType'],
            sizeBytes: payload.file.size,
            folder: 'posts',
          },
          token
        );

        const finalMediaUrl = await uploadMediaWithProgress(payload.file, signed, (pct) => {
          setUploadProgress(pct);
          setPosts((prev) =>
            prev.map((p) =>
              p.clientMutationId === clientMutationId ? { ...p, uploadProgress: pct } : p
            )
          );
        });

        const persisted = await createPost(
          {
            caption: payload.caption,
            category: payload.category,
            location: payload.location,
            tags: payload.tags,
            mediaUrl: finalMediaUrl,
            mediaType: payload.file.type.startsWith('video/') ? 'video' : 'image',
            mediaAlt: payload.mediaAlt,
            clientMutationId,
          },
          token
        );

        setPosts((prev) =>
          prev.map((p) =>
            p.clientMutationId === clientMutationId ? { ...persisted, optimistic: false } : p
          )
        );
      } catch (err) {
        setPosts((prev) => prev.filter((p) => p.clientMutationId !== clientMutationId));
        throw err;
      } finally {
        URL.revokeObjectURL(localPreview);
        setTimeout(() => setUploadProgress(null), 600);
      }
    },
    [getBearerToken, user]
  );

  const handleToggleLike = useCallback(
    async (postId: string) => {
      const token = await getBearerToken();
      if (!token || !user) {
        setShowAuthModal(true);
        return;
      }
      setPosts((prev) =>
        prev.map((p) => {
          if (p._id !== postId) return p;
          const already = p.likedBy.includes(user.uid);
          const likedBy = already
            ? p.likedBy.filter((u) => u !== user.uid)
            : [...p.likedBy, user.uid];
          return { ...p, likedBy, likesCount: likedBy.length };
        })
      );

      try {
        const delta = await toggleLikePost(postId, token);
        setPosts((prev) =>
          prev.map((p) =>
            p._id === delta.postId
              ? { ...p, likedBy: delta.likedBy, likesCount: delta.likesCount }
              : p
          )
        );
      } catch (err) {
        setBannerError(err instanceof Error ? err.message : 'Like action failed');
      }
    },
    [getBearerToken, user]
  );

  const handleAddComment = useCallback(
    async (postId: string, body: string) => {
      const token = await getBearerToken();
      if (!token) {
        setShowAuthModal(true);
        throw new Error('Sign in required to comment (HTTP 401).');
      }
      const delta = await createComment(postId, body, token);
      setPosts((prev) =>
        prev.map((p) => {
          if (p._id !== delta.postId) return p;
          if (p.comments.some((c) => c._id === delta.comment._id)) return p;
          return { ...p, comments: [...p.comments, delta.comment] };
        })
      );
    },
    [getBearerToken]
  );

  const handleDeletePost = useCallback(
    async (postId: string) => {
      const token = await getBearerToken();
      if (!token) return;
      await deletePost(postId, token);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
    },
    [getBearerToken]
  );

  const handleAddStory = useCallback(
    async (payload: {
      file: File;
      title: string;
      incidentLocation: string;
      mediaAlt: string;
      severity: 'update' | 'urgent' | 'verified';
    }) => {
      const token = await getBearerToken();
      if (!token) {
        setShowAuthModal(true);
        throw new Error('Sign in required (HTTP 401).');
      }
      const signed = await signMediaUpload(
        {
          filename: payload.file.name,
          contentType: payload.file.type as Parameters<typeof signMediaUpload>[0]['contentType'],
          sizeBytes: payload.file.size,
          folder: 'stories',
        },
        token
      );
      const url = await uploadMediaWithProgress(payload.file, signed, () => {});
      const story = await createStory(
        {
          title: payload.title,
          incidentLocation: payload.incidentLocation,
          mediaUrl: url,
          mediaAlt: payload.mediaAlt,
          severity: payload.severity,
        },
        token
      );
      setStories((prev) => (prev.some((s) => s._id === story._id) ? prev : [story, ...prev]));
    },
    [getBearerToken]
  );

  return (
    <>
      <a href="#main-feed" className="skip-link">
        Skip to Evidence Feed
      </a>

      <header className="navbar">
        <nav className="navbar-inner" aria-label="Primary navigation">
          <h1 className="brand" style={{ margin: 0 }}>
            <ShieldCheck size={22} color="#38bdf8" aria-hidden="true" />
            <span>#JusticeForHimassTanVuu</span>
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.55rem' }}>
            <span
              className={`pill ${connectionState === 'connected' ? 'pill--live' : ''}`}
              aria-live="polite"
            >
              <Radio size={13} aria-hidden="true" /> Pusher: {connectionState}
            </span>

            <button
              type="button"
              className="btn"
              onClick={() => void handleTest401Guard()}
            >
              <ShieldAlert size={15} aria-hidden="true" /> Test 401 Guard
            </button>

            <button
              type="button"
              className="btn"
              onClick={() => void handleSignCloudinaryContract()}
            >
              Sign Cloudinary (TTL 3600s)
            </button>

            <button
              type="button"
              className={`btn ${useContractCard ? 'btn--pressed' : ''}`}
              aria-pressed={useContractCard}
              onClick={() => setUseContractCard((v) => !v)}
            >
              {useContractCard ? 'Card: EvidencePostCard' : 'Card: Full PostCard'}
            </button>

            {user ? (
              <>
                <span className="pill">{user.name}</span>
                <button type="button" className="btn" onClick={() => void signOutUser()}>
                  <LogOut size={15} aria-hidden="true" /> Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setShowAuthModal(true)}
              >
                <LogIn size={15} aria-hidden="true" /> Sign In
              </button>
            )}
          </div>
        </nav>
      </header>

      <main id="main-feed" className="container">
        {bannerError && (
          <div className="alert alert--error" role="alert">
            {bannerError}
          </div>
        )}

        {guard401Result && (
          <div className="alert alert--info" role="status" aria-live="polite">
            <strong>Auth Middleware Probe:</strong> {guard401Result}
          </div>
        )}

        {cloudinaryContract && (
          <section className="alert alert--info" role="status" aria-live="polite">
            <strong>POST /sign-cloudinary (HTTP 200 OK — Ephemeral TTL = {cloudinaryContract.ttl}s):</strong>
            <pre style={{ margin: '0.5rem 0 0', overflowX: 'auto', fontSize: '0.8rem' }}>
              {JSON.stringify(cloudinaryContract, null, 2)}
            </pre>
          </section>
        )}

        <StoriesCarousel
          stories={stories}
          onOpenAddStory={() => {
            if (!user) setShowAuthModal(true);
            else setShowStoryModal(true);
          }}
        />

        <PostComposer
          isAuthenticated={Boolean(user)}
          uploadProgress={uploadProgress}
          onSubmitPost={handleSubmitPost}
          onRequireSignIn={() => setShowAuthModal(true)}
        />

        <section aria-labelledby="feed-heading">
          <h2 id="feed-heading" style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>
            Live Social Evidence Feed ({posts.length})
          </h2>

          {loading ? (
            <p role="status">Loading evidence records...</p>
          ) : (
            posts.map((post) =>
              useContractCard ? (
                <EvidencePostCard
                  key={post._id}
                  post={{
                    _id: post._id,
                    username: post.authorName,
                    mediaUrl: post.mediaUrl,
                    caption: post.caption,
                    mediaAlt: post.mediaAlt,
                    createdAt: post.createdAt,
                  }}
                />
              ) : (
                <PostCard
                  key={post._id}
                  post={post}
                  currentUid={user?.uid ?? null}
                  onToggleLike={handleToggleLike}
                  onAddComment={handleAddComment}
                  onDeletePost={handleDeletePost}
                />
              )
            )
          )}
        </section>
      </main>

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
      {showStoryModal && (
        <AddStoryModal
          onClose={() => setShowStoryModal(false)}
          onSubmitStory={handleAddStory}
        />
      )}
    </>
  );
}
