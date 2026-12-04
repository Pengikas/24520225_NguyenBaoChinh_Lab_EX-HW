import { useEffect } from 'react';
import { queryClips } from '../data/evidenceClips.js';

export function useEvidenceMcp() {
  useEffect(() => {
    if (!('modelContext' in navigator)) return;

    navigator.modelContext.registerTool({
      name: 'searchEvidenceClips',
      description:
        'Query FPS telemetry and handcam clips by player',
      parameters: {
        type: 'object',
        properties: { player: { type: 'string' } }
      },
      readOnlyHint: true,
      execute: async ({ player }) => queryClips(player)
    });

    return () =>
      navigator.modelContext.unregisterTool('searchEvidenceClips');
  }, []);
}
