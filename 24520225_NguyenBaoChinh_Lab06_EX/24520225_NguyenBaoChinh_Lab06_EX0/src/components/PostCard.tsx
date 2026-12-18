import { useState } from 'react';
import type { Post } from '../types/post';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const [liked, setLiked] = useState<boolean>(false);

  return (
    <article className="post">
      <header className="post__header">
        <strong className="post__author">{post.user}</strong>
        {post.timestamp && (
          <time className="post__time" dateTime={post.timestamp}>
            {new Date(post.timestamp).toLocaleString()}
          </time>
        )}
      </header>

      <p className="post__caption">{post.caption}</p>

      {post.imageUrl && (
        <img
          className="post__image"
          src={post.imageUrl}
          alt={`Post by ${post.user}`}
          loading="lazy"
        />
      )}

      {/* Replace <div className='post__option'> with semantic accessible <button> */}
      <div className="post__options">
        <button
          type="button"
          className="post__option"
          aria-pressed={liked}
          onClick={() => setLiked((prev) => !prev)}
        >
          {liked ? 'Liked' : 'Like'}
        </button>

        <button type="button" className="post__option">
          Comment
        </button>

        <button type="button" className="post__option">
          Share
        </button>
      </div>
    </article>
  );
}
