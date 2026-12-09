import { useCallback, useEffect, useState } from 'react';

function getOrCreateVoterHash() {
  const key = 'justice_voter_hash_v1';
  let existing = localStorage.getItem(key);
  if (!existing) {
    existing = `uit-s3t-${crypto.randomUUID()}`;
    localStorage.setItem(key, existing);
  }
  return existing;
}

export function useReelsFeed() {
  const [voterHash] = useState(() => getOrCreateVoterHash());
  const [reels, setReels] = useState([]);
  const [timeline, setTimeline] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [endorsingId, setEndorsingId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchArchive() {
      setLoading(true);
      setError('');
      try {
        const [reelsRes, timelineRes] = await Promise.all([
          fetch(`/api/v2/reels?voterHash=${encodeURIComponent(voterHash)}`, {
            signal: controller.signal,
          }),
          fetch('/api/v2/case-timeline', { signal: controller.signal }),
        ]);

        if (!reelsRes.ok) throw new Error(`Reels API error (${reelsRes.status})`);
        if (!timelineRes.ok) throw new Error(`Timeline API error (${timelineRes.status})`);

        const reelsData = await reelsRes.json();
        const timelineData = await timelineRes.json();
        setReels(reelsData.reels || []);
        setTimeline(timelineData);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Failed to load archive.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchArchive();
    return () => controller.abort();
  }, [voterHash]);

  const endorseReel = useCallback(
    async (reelId) => {
      setEndorsingId(reelId);
      setStatusMessage('');
      try {
        const res = await fetch(`/api/v2/reels/${reelId}/endorse`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-voter-hash': voterHash,
          },
          body: JSON.stringify({ voterHash }),
        });

        const data = await res.json();

        if (res.status === 409) {
          setStatusMessage('HTTP 409 (E11000): You already endorsed this clip.');
          setReels((prev) =>
            prev.map((r) => (r._id === reelId ? { ...r, endorsedByMe: true } : r))
          );
          return;
        }

        if (!res.ok) throw new Error(data.message || `Error ${res.status}`);

        setReels((prev) => prev.map((r) => (r._id === reelId ? data.reel : r)));
        setStatusMessage('Endorsement recorded atomically ($inc).');
      } catch (err) {
        setStatusMessage(err.message || 'Failed to endorse.');
      } finally {
        setEndorsingId(null);
      }
    },
    [voterHash]
  );

  return { reels, timeline, loading, error, statusMessage, endorsingId, endorseReel };
}
