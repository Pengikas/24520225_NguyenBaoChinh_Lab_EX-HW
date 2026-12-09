import { useEffect, useRef } from 'react';
import Pusher from 'pusher-js';

// Singleton instance -> keeps EXACTLY 1 shared WebSocket connection across the entire app
let sharedPusherClient = null;

function getSharedPusherClient() {
  if (sharedPusherClient) return sharedPusherClient;
  const key = import.meta.env.VITE_PUSHER_KEY;
  const cluster = import.meta.env.VITE_PUSHER_CLUSTER || 'ap1';
  if (!key) return null;
  sharedPusherClient = new Pusher(key, { cluster, forceTLS: true });
  return sharedPusherClient;
}

export function usePusherRoom(roomId, onMessage) {
  // Use a ref so the latest callback always runs WITHOUT re-subscribing to the channel
  const callbackRef = useRef(onMessage);
  callbackRef.current = onMessage;

  useEffect(() => {
    const client = getSharedPusherClient();
    if (!client || !roomId) return undefined;

    const channelName = `room-${roomId}`;
    const channel = client.subscribe(channelName);

    const handler = (payload) => {
      callbackRef.current?.(payload);
    };

    channel.bind('new-message', handler);

    return () => {
      channel.unbind('new-message', handler);
      client.unsubscribe(channelName);
    };
  }, [roomId]);
}
