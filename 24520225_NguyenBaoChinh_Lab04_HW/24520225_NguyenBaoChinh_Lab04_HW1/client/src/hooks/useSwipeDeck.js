import { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:4000/api';

export function useSwipeDeck() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchProfiles() {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/profiles`, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!controller.signal.aborted) {
          setProfiles(data);
          setError(null);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }
    fetchProfiles();
    return () => controller.abort();
  }, []);

  const persistSwipe = async (profileId, action) => {
    const res = await fetch(`${API_BASE}/swipe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, action }),
    });
    if (!res.ok) throw new Error('Failed to save swipe');
    return res.json();
  };

  return { profiles, loading, error, persistSwipe };
}
