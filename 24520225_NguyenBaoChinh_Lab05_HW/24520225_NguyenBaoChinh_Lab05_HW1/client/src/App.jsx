import { useMemo, useState } from 'react';
import { useReelsFeed } from './hooks/useReelsFeed.js';
import { FilterHeader } from './components/FilterHeader.jsx';
import { ReelsFeed } from './components/ReelsFeed.jsx';
import { CaseTimelineModal } from './components/CaseTimelineModal.jsx';

export default function App() {
  const { reels, timeline, loading, error, statusMessage, endorsingId, endorseReel } =
    useReelsFeed();

  const [selectedPlayer, setSelectedPlayer] = useState('ALL');
  const [selectedStage, setSelectedStage] = useState('ALL');
  const [isTimelineOpen, setIsTimelineOpen] = useState(false);

  // Zero-Effect Derived Filtering: tính trực tiếp lúc render, không dùng useEffect + setState
  const filteredReels = useMemo(() => {
    return reels.filter((reel) => {
      const matchPlayer = selectedPlayer === 'ALL' || reel.playerTag === selectedPlayer;
      const matchStage = selectedStage === 'ALL' || reel.tournamentStage === selectedStage;
      return matchPlayer && matchStage;
    });
  }, [reels, selectedPlayer, selectedStage]);

  return (
    <>
      <FilterHeader
        selectedPlayer={selectedPlayer}
        selectedStage={selectedStage}
        onSelectPlayer={setSelectedPlayer}
        onSelectStage={setSelectedStage}
        visibleCount={filteredReels.length}
        onOpenTimeline={() => setIsTimelineOpen(true)}
      />

      {statusMessage && (
        <div className="status-banner" role="status" aria-live="polite">
          {statusMessage}
        </div>
      )}

      {loading ? (
        <main className="empty-state"><p>Loading 60fps telemetry archive…</p></main>
      ) : error ? (
        <main className="empty-state" role="alert"><h2>Error</h2><p>{error}</p></main>
      ) : (
        <ReelsFeed
          reels={filteredReels}
          onEndorse={endorseReel}
          endorsingId={endorsingId}
          onResetFilters={() => {
            setSelectedPlayer('ALL');
            setSelectedStage('ALL');
          }}
        />
      )}

      <CaseTimelineModal
        timeline={timeline}
        isOpen={isTimelineOpen}
        onClose={() => setIsTimelineOpen(false)}
      />
    </>
  );
}
