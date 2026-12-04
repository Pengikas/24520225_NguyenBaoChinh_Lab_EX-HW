import { useEffect, useState } from 'react';
import { ReelCard } from './ReelCard';
import './ReelsFeed.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function ReelsFeed() {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isCancelled = false;
    async function fetchReels() {
      try {
        const res = await fetch(`${API_BASE}/api/v2/reels`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!isCancelled) {
          setReels(data);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(`Could not load reels from ${API_BASE}/api/v2/reels (${err.message})`);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }
    fetchReels();
    return () => {
      isCancelled = true;
    };
  }, []);

  const handleEndorse = async (id) => {
    const res = await fetch(`${API_BASE}/api/v2/reels/${id}/endorse`, {
      method: 'PATCH',
    });
    if (!res.ok) return;
    const updatedReel = await res.json();
    setReels((prev) =>
      prev.map((item) => (item._id === updatedReel._id ? updatedReel : item))
    );
  };

  if (loading) {
    return (
      <section className="reels-status" aria-busy="true" aria-live="polite">
        Loading vertical reels...
      </section>
    );
  }

  if (error) {
    return (
      <section className="reels-status reels-error" role="alert">
        {error}
      </section>
    );
  }

  return (
    <section className="reels-viewport" aria-label="Vertical Evidence Reels Feed">
      {reels.map((reel) => (
        <ReelCard key={reel._id} reel={reel} onEndorse={handleEndorse} />
      ))}
    </section>
  );
}
