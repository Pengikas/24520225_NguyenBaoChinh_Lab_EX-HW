import { ReelCard } from './ReelCard.jsx';

export function ReelsFeed({ reels, onEndorse, endorsingId, onResetFilters }) {
  if (reels.length === 0) {
    return (
      <main className="empty-state">
        <h2>No telemetry clips match this filter</h2>
        <button type="button" className="pill-btn" onClick={onResetFilters}>
          Reset Filters
        </button>
      </main>
    );
  }

  return (
    <main className="reels-feed" aria-label="60fps Handcam POV Reels Feed">
      {reels.map((reel) => (
        <ReelCard
          key={reel._id}
          reel={reel}
          onEndorse={onEndorse}
          endorsingId={endorsingId}
        />
      ))}
    </main>
  );
}
