import { useEffect, useState } from 'react';
import { z } from 'zod';
import { DirectMediaUpload } from './components/DirectMediaUpload';
import { postSchema, type Post } from './types/post';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';
const postsListSchema = z.array(postSchema);

export default function App() {
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    const loadPosts = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v2/posts`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const raw: unknown = await res.json();
        const parsed = postsListSchema.safeParse(raw);
        if (parsed.success) {
          setPosts(parsed.data);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    };

    void loadPosts();
    return () => controller.abort();
  }, []);

  const handlePostCreated = (newPost: Post) => {
    setPosts((prev) =>
      prev.some((p) => p._id === newPost._id) ? prev : [newPost, ...prev]
    );
  };

  return (
    <main className="container">
      <h1>Lab 6 — Exercise 1: Presigned Storage &amp; Express 5 Media API</h1>

      <DirectMediaUpload onPostCreated={handlePostCreated} />

      <section aria-label="Posts list">
        {posts.map((post) => (
          <article key={post._id} className="card">
            <p className="meta">Author UID: {post.authorUid}</p>
            <p>{post.caption}</p>
            {post.mediaUrl && (
              <img
                src={post.mediaUrl}
                alt={post.caption}
                className="media"
                loading="lazy"
              />
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
