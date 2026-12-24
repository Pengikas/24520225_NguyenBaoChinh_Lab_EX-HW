import React, { useState } from 'react';
import type { Post } from '../types/post';

interface PostCardProps {
  post: Post;
}

export const EvidencePostCard: React.FC<PostCardProps> = ({ post }) => {
  const [verified, setVerified] = useState(false);

  return (
    <article className="evidence-card" aria-labelledby={`evidence-user-${post._id}`}>
      <header className="flex justify-between">
        <h3 id={`evidence-user-${post._id}`} style={{ margin: 0, fontSize: '1rem' }}>
          {post.username}
        </h3>
        <time dateTime={post.createdAt} style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          {new Date(post.createdAt).toLocaleDateString()}
        </time>
      </header>

      <img
        src={post.mediaUrl}
        alt={post.mediaAlt || post.caption}
        loading="lazy"
        className="media-preview"
      />

      <p style={{ margin: '0.75rem 0' }}>{post.caption}</p>

      <button
        type="button"
        className={`btn ${verified ? 'btn--pressed' : ''}`}
        aria-pressed={verified}
        onClick={() => setVerified(!verified)}
      >
        {verified ? 'Evidence Verified' : 'Verify Evidence'}
      </button>
    </article>
  );
};
