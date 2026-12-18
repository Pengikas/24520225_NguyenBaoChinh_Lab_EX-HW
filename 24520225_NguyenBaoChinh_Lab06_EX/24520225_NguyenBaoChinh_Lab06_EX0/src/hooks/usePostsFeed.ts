import { useCallback, useEffect, useState } from 'react';
import Pusher from 'pusher-js';
import { z } from 'zod';
import { postSchema, type Post } from '../types/post';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';
const PUSHER_KEY = import.meta.env.VITE_PUSHER_KEY ?? '';
const PUSHER_CLUSTER = import.meta.env.VITE_PUSHER_CLUSTER ?? 'ap1';

const postsArraySchema = z.array(postSchema);

export function usePostsFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Delta-State merge với _id deduplication
  const mergeDeltaPost = useCallback((incomingPost: Post) => {
    setPosts((prevPosts) => {
      const alreadyExists = prevPosts.some((p) => p._id === incomingPost._id);
      if (alreadyExists) {
        return prevPosts;
      }
      return [incomingPost, ...prevPosts];
    });
  }, []);

  // 1. Fetch danh sách /posts ban đầu 1 lần duy nhất
  useEffect(() => {
    const controller = new AbortController();

    const fetchInitialPosts = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/posts`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch posts (HTTP ${response.status})`);
        }

        const rawData: unknown = await response.json();
        const parsed = postsArraySchema.safeParse(rawData);
        if (parsed.success) {
          setPosts(parsed.data);
        } else {
          setPosts([]);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Không thể tải danh sách bài viết');
      } finally {
        setLoading(false);
      }
    };

    void fetchInitialPosts();

    return () => {
      controller.abort();
    };
  }, []);

  // 2. Real-time Delta-State Sync qua Pusher + Clean Resource Teardown
  useEffect(() => {
    if (!PUSHER_KEY) return;

    const pusher = new Pusher(PUSHER_KEY, {
      cluster: PUSHER_CLUSTER,
    });

    const channel = pusher.subscribe('posts');

    channel.bind('inserted', (payload: unknown) => {
      const parsed = postSchema.safeParse(payload);
      if (parsed.success) {
        mergeDeltaPost(parsed.data);
      }
    });

    return () => {
      channel.unbind_all();
      pusher.disconnect();
    };
  }, [mergeDeltaPost]);

  return { posts, loading, error, mergeDeltaPost };
}
