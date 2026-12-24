import { useState, type FormEvent } from 'react';
import {
  Heart,
  Bookmark,
  MessageSquare,
  MapPin,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { CreateCommentSchema, type PostDTO } from '@justice/shared';

export interface OptimisticPost extends PostDTO {
  optimistic?: boolean;
  uploadProgress?: number;
}

interface PostCardProps {
  post: OptimisticPost;
  currentUid: string | null;
  onToggleLike: (postId: string) => Promise<void>;
  onAddComment: (postId: string, body: string) => Promise<void>;
  onDeletePost: (postId: string) => Promise<void>;
}

export function PostCard({
  post,
  currentUid,
  onToggleLike,
  onAddComment,
  onDeletePost,
}: PostCardProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [likePending, setLikePending] = useState(false);

  const isLiked = Boolean(currentUid && post.likedBy.includes(currentUid));
  const isOwner = Boolean(currentUid && post.authorUid === currentUid);

  const handleLikeClick = async () => {
    if (post.optimistic || likePending) return;
    setLikePending(true);
    try {
      await onToggleLike(post._id);
    } finally {
      setLikePending(false);
    }
  };

  const handleCommentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = CreateCommentSchema.safeParse({ body: commentInput });
    if (!parsed.success) {
      setCommentError(parsed.error.issues[0]?.message ?? 'Invalid comment');
      return;
    }
    setCommentError(null);
    setSubmittingComment(true);
    try {
      await onAddComment(post._id, parsed.data.body);
      setCommentInput('');
    } catch (err) {
      setCommentError(err instanceof Error ? err.message : 'Failed to post comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <article
      className="card"
      aria-busy={post.optimistic ? 'true' : 'false'}
      aria-labelledby={`post-author-${post._id}`}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '0.75rem',
        }}
      >
        <div>
          <h3 id={`post-author-${post._id}`} style={{ margin: 0, fontSize: '1rem' }}>
            {post.authorName}{' '}
            {post.verifiedEvidence && (
              <span className="pill pill--live" style={{ marginLeft: '0.4rem' }}>
                <CheckCircle2 size={13} aria-hidden="true" /> Verified Record
              </span>
            )}
            {post.optimistic && (
              <span className="pill" style={{ marginLeft: '0.4rem' }}>
                Uploading ({post.uploadProgress ?? 0}%)...
              </span>
            )}
          </h3>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.6rem',
              marginTop: '0.25rem',
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
            }}
          >
            <time dateTime={post.createdAt}>
              {new Date(post.createdAt).toLocaleString()}
            </time>
            {post.location && (
              <span>
                <MapPin size={13} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                {post.location}
              </span>
            )}
            <span className="pill">{post.category.toUpperCase()}</span>
          </div>
        </div>

        {isOwner && !post.optimistic && (
          <button
            type="button"
            className="btn btn--danger"
            aria-label="Delete your evidence post"
            onClick={() => void onDeletePost(post._id)}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        )}
      </header>

      {post.optimistic && (
        <div style={{ marginTop: '0.6rem' }}>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Optimistic post media upload progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={post.uploadProgress ?? 0}
          >
            <div
              className="progress-fill"
              style={{ width: `${post.uploadProgress ?? 0}%` }}
            />
          </div>
        </div>
      )}

      <p style={{ margin: '0.85rem 0 0.5rem', whiteSpace: 'pre-wrap' }}>{post.caption}</p>

      {post.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
          {post.tags.map((tag) => (
            <span key={`${post._id}-tag-${tag}`} className="pill">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {post.mediaType === 'video' ? (
        <video className="post-media" src={post.mediaUrl} controls aria-label={post.mediaAlt} />
      ) : (
        <img className="post-media" src={post.mediaUrl} alt={post.mediaAlt} loading="lazy" />
      )}

      <footer className="post-actions">
        <button
          type="button"
          className={`btn ${isLiked ? 'btn--pressed' : ''}`}
          aria-pressed={isLiked}
          aria-label={isLiked ? 'Remove support from this evidence' : 'Support this evidence'}
          disabled={post.optimistic || likePending}
          onClick={() => void handleLikeClick()}
        >
          <Heart
            size={16}
            aria-hidden="true"
            fill={isLiked ? 'currentColor' : 'none'}
          />
          Support ({post.likesCount})
        </button>

        <button
          type="button"
          className={`btn ${showComments ? 'btn--pressed' : ''}`}
          aria-expanded={showComments}
          aria-controls={`comments-panel-${post._id}`}
          disabled={post.optimistic}
          onClick={() => setShowComments((v) => !v)}
        >
          <MessageSquare size={16} aria-hidden="true" />
          Comments ({post.comments.length})
        </button>

        <button
          type="button"
          className={`btn ${isBookmarked ? 'btn--pressed' : ''}`}
          aria-pressed={isBookmarked}
          aria-label={isBookmarked ? 'Remove evidence bookmark' : 'Bookmark evidence'}
          onClick={() => setIsBookmarked((v) => !v)}
        >
          <Bookmark
            size={16}
            aria-hidden="true"
            fill={isBookmarked ? 'currentColor' : 'none'}
          />
          {isBookmarked ? 'Saved' : 'Save'}
        </button>
      </footer>

      {showComments && (
        <div
          id={`comments-panel-${post._id}`}
          style={{ marginTop: '0.9rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}
        >
          {post.comments.length === 0 ? (
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              No verification notes yet.
            </p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 0.85rem' }}>
              {post.comments.map((c) => (
                <li
                  key={c._id}
                  style={{
                    padding: '0.55rem 0.75rem',
                    marginBottom: '0.45rem',
                    borderRadius: '0.55rem',
                    background: 'var(--surface-alt)',
                  }}
                >
                  <strong>{c.authorName}</strong>{' '}
                  <time
                    dateTime={c.createdAt}
                    style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}
                  >
                    {new Date(c.createdAt).toLocaleTimeString()}
                  </time>
                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem' }}>{c.body}</p>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={(e) => void handleCommentSubmit(e)} noValidate>
            <label htmlFor={`comment-input-${post._id}`} className="skip-link">
              Add verification comment
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                id={`comment-input-${post._id}`}
                type="text"
                className="input"
                placeholder="Write a Zod-validated comment (min 2 chars)..."
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
              />
              <button
                type="submit"
                className="btn btn--primary"
                disabled={submittingComment}
              >
                Post
              </button>
            </div>
            {commentError && (
              <p className="error-text" role="alert">
                {commentError}
              </p>
            )}
          </form>
        </div>
      )}
    </article>
  );
}
