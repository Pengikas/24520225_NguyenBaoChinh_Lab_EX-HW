import { useEffect, useState } from 'react';
import Pusher from 'pusher-js';
import {
  PUSHER_EVENTS,
  type PostDTO,
  type StoryDTO,
  type PostLikedDelta,
  type PostCommentedDelta,
  type PostDeletedDelta,
} from '@justice/shared';

interface UsePusherFeedSyncHandlers {
  onPostCreated: (post: PostDTO) => void;
  onPostLiked: (delta: PostLikedDelta) => void;
  onPostCommented: (delta: PostCommentedDelta) => void;
  onPostDeleted: (delta: PostDeletedDelta) => void;
  onStoryCreated: (story: StoryDTO) => void;
}

export function usePusherFeedSync(handlers: UsePusherFeedSyncHandlers) {
  const [connectionState, setConnectionState] = useState<string>('connecting');

  useEffect(() => {
    const key = (import.meta.env.VITE_PUSHER_KEY as string | undefined) || 'local-dev-key';
    const cluster = (import.meta.env.VITE_PUSHER_CLUSTER as string | undefined) || 'ap1';
    const wsHost = import.meta.env.VITE_PUSHER_WS_HOST as string | undefined;
    const wsPort = Number(import.meta.env.VITE_PUSHER_WS_PORT || 5050);
    const channelName =
      (import.meta.env.VITE_PUSHER_CHANNEL as string | undefined) || 'justice-feed';

    let disposed = false;
    let pusher: Pusher | null = null;
    let channel: ReturnType<Pusher['subscribe']> | null = null;

    const onStateChange = (states: { current: string }) => {
      if (!disposed) {
        setConnectionState(states.current);
      }
    };

    // Defer socket creation by one tick so React 19 StrictMode's instant double-mount
    // does not abort an in-flight WebSocket handshake and log a console warning.
    const timer = window.setTimeout(() => {
      if (disposed) return;

      pusher = wsHost
        ? new Pusher(key, {
            cluster,
            wsHost,
            wsPort,
            forceTLS: false,
            enabledTransports: ['ws'],
          })
        : new Pusher(key, {
            cluster,
            forceTLS: true,
          });

      pusher.connection.bind('state_change', onStateChange);

      channel = pusher.subscribe(channelName);
      channel.bind(PUSHER_EVENTS.POST_CREATED, handlers.onPostCreated);
      channel.bind(PUSHER_EVENTS.POST_LIKED, handlers.onPostLiked);
      channel.bind(PUSHER_EVENTS.POST_COMMENTED, handlers.onPostCommented);
      channel.bind(PUSHER_EVENTS.POST_DELETED, handlers.onPostDeleted);
      channel.bind(PUSHER_EVENTS.STORY_CREATED, handlers.onStoryCreated);
    }, 0);

    // Automatic cleanup prevents memory leaks and duplicate listeners
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      if (channel) {
        channel.unbind_all();
      }
      if (pusher) {
        pusher.unsubscribe(channelName);
        pusher.connection.unbind('state_change', onStateChange);
        pusher.disconnect();
      }
    };
  }, [handlers]);

  return { connectionState };
}
