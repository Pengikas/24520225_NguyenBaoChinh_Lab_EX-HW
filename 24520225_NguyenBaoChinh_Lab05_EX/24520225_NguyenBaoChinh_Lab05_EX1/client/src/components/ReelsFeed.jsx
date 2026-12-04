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
      prev.map((item) =>
        item._id === updatedReel._id
          ? { ...updatedReel, endorsements: Math.max(item.endorsements, updatedReel.endorsements) }
          : item
      )
    );
  };

  const handleStressTest = async (id, beforeCount) => {
    const requests = Array.from({ length: 10 }, () =>
      fetch(`${API_BASE}/api/v2/reels/${id}/endorse`, { method: 'PATCH' })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null)
    );
    const results = await Promise.all(requests);
    const validResults = results.filter((item) => item && typeof item.endorsements === 'number');
    if (validResults.length === 0) {
      console.log(`[Reels] STRESS_TEST_10 ${id}: Before: ${beforeCount} → After: ${beforeCount} (Mismatch)`);
      return { ok: false, before: beforeCount, after: beforeCount, received: 0 };
    }

    const highestReel = validResults.reduce((best, curr) =>
      curr.endorsements > best.endorsements ? curr : best
    );
    const afterCount = Math.max(beforeCount, highestReel.endorsements);
    const ok = validResults.length === 10 && afterCount >= beforeCount + 10;

    setReels((prev) =>
      prev.map((item) =>
        item._id === id
          ? { ...highestReel, endorsements: Math.max(item.endorsements, highestReel.endorsements) }
          : item
      )
    );
    console.log(
      `[Reels] STRESS_TEST_10 ${id}: Before: ${beforeCount} → After: ${afterCount} (${ok ? 'Atomic OK' : 'Mismatch'})`
    );
    return { ok, before: beforeCount, after: afterCount, received: validResults.length };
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
    <div className="reels-shell">
      <aside className="reels-context-banner" aria-label="Sprint 2 Handcam POV Context">
        <span className="reels-context-tag">
          SPRINT 2 · #JusticeForHimassTanVuu · ATOMIC PETITION COUNTER
        </span>
        <p className="reels-context-copy">
          PGS viewership dropped ~66% post-ban — community demands full 60fps Handcam POV telemetry verification.
        </p>
      </aside>
      <section className="reels-viewport" aria-label="Vertical Evidence Reels Feed">
        {reels.map((reel) => (
          <ReelCard
            key={reel._id}
            reel={reel}
            onEndorse={handleEndorse}
            onStressTest={handleStressTest}
          />
        ))}
      </section>
    </div>
  );
}
