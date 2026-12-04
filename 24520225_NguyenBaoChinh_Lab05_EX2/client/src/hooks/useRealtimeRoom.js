import { useEffect, useRef } from 'react';
import Pusher from 'pusher-js';

export function useRealtimeRoom(roomId, onMessage) {
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  useEffect(() => {
    const client = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER
    });

    const channel = client.subscribe(`room-${roomId}`);
    channel.bind('chat-message', (data) => onMessageRef.current(data));

    return () => {
      channel.unbind_all();
      client.unsubscribe(`room-${roomId}`);
      client.disconnect();
    };
  }, [roomId]); // Strict dependency: roomId only
}
