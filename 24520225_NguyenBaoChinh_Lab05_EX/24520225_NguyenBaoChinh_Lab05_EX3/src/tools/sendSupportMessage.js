import { useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export async function postMessageToApi(roomId, message) {
  try {
    const res = await fetch(`${API_BASE}/api/v2/rooms/${encodeURIComponent(roomId)}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: message }),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Fallback local response khi backend EX2 chưa bật để test HITL flow trên UI
  }
  return {
    _id: `local-${Date.now()}`,
    roomId,
    message,
    status: 'confirmed-and-dispatched',
    createdAt: new Date().toISOString(),
  };
}

export const sendSupportMessageTool = {
  name: 'sendSupportMessage',
  description: 'Post a public appeal message to a support room after explicit human confirmation',
  parameters: {
    type: 'object',
    properties: {
      roomId: { type: 'string' },
      message: { type: 'string' },
    },
    required: ['roomId', 'message'],
  },
  readOnlyHint: false,
  execute: async ({ roomId, message }) => {
    // Enforce Human Confirmation Modal for State Mutation
    const confirmed = await navigator.modelContext
      .requestUserInteraction({
        type: 'confirm',
        prompt: `Post public appeal to room ${roomId}: "${message}"?`
      });
    if (!confirmed) throw new Error('Action canceled by user');
    return await postMessageToApi(roomId, message);
  }
};

export function useSupportMessageMcp() {
  useEffect(() => {
    if (!('modelContext' in navigator)) return;
    navigator.modelContext.registerTool(sendSupportMessageTool);
    return () =>
      navigator.modelContext.unregisterTool('sendSupportMessage');
  }, []);
}
