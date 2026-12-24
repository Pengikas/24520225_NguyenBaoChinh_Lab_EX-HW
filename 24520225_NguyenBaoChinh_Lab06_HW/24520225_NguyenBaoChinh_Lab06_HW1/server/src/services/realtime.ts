import type { Server as HttpServer } from 'node:http';
import crypto from 'node:crypto';
import Pusher from 'pusher';
import { WebSocketServer, WebSocket } from 'ws';
import { env } from '../config/env.js';

let pusherClient: Pusher | null = null;
const localSubscribers = new Map<string, Set<WebSocket>>();

if (env.PUSHER_APP_ID && env.PUSHER_KEY && env.PUSHER_SECRET) {
  pusherClient = new Pusher({
    appId: env.PUSHER_APP_ID,
    key: env.PUSHER_KEY,
    secret: env.PUSHER_SECRET,
    cluster: env.PUSHER_CLUSTER,
    useTLS: true,
  });
  console.log(`✅ Pusher Cloud configured (cluster=${env.PUSHER_CLUSTER})`);
}

/**
 * Local Pusher-protocol WebSocket server (only used when PUSHER_APP_ID is unset).
 * Compatible with pusher-js protocol 7 on the frontend.
 */
export function attachLocalPusherRelay(httpServer: HttpServer): void {
  if (pusherClient) return;

  const wss = new WebSocketServer({ server: httpServer });
  wss.on('connection', (ws) => {
    const socketId = `${crypto.randomInt(100000, 999999)}.${crypto.randomInt(100000, 999999)}`;
    ws.send(
      JSON.stringify({
        event: 'pusher:connection_established',
        data: JSON.stringify({ socket_id: socketId, activity_timeout: 120 }),
      })
    );

    const joined = new Set<string>();

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          event?: string;
          data?: string | { channel?: string };
        };
        const parsedData =
          typeof msg.data === 'string'
            ? (JSON.parse(msg.data) as { channel?: string })
            : msg.data;

        if (msg.event === 'pusher:ping') {
          ws.send(JSON.stringify({ event: 'pusher:pong', data: '{}' }));
        } else if (msg.event === 'pusher:subscribe' && parsedData?.channel) {
          const ch = parsedData.channel;
          if (!localSubscribers.has(ch)) localSubscribers.set(ch, new Set());
          localSubscribers.get(ch)?.add(ws);
          joined.add(ch);
          ws.send(
            JSON.stringify({
              event: 'pusher_internal:subscription_succeeded',
              channel: ch,
              data: '{}',
            })
          );
        } else if (msg.event === 'pusher:unsubscribe' && parsedData?.channel) {
          localSubscribers.get(parsedData.channel)?.delete(ws);
          joined.delete(parsedData.channel);
        }
      } catch {
        // Ignore malformed frames
      }
    });

    ws.on('close', () => {
      for (const ch of joined) {
        localSubscribers.get(ch)?.delete(ws);
      }
    });
  });

  console.log('✅ Local Pusher-protocol WebSocket relay attached on HTTP server');
}

export async function publishDeltaEvent(eventName: string, payload: unknown): Promise<void> {
  const channel = env.PUSHER_CHANNEL;

  if (pusherClient) {
    await pusherClient.trigger(channel, eventName, payload);
    return;
  }

  const clients = localSubscribers.get(channel);
  if (!clients || clients.size === 0) return;

  const frame = JSON.stringify({
    event: eventName,
    channel,
    data: JSON.stringify(payload),
  });

  for (const ws of clients) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(frame);
    }
  }
}
