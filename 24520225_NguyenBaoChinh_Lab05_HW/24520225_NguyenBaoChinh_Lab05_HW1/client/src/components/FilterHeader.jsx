const PLAYERS = ['ALL', 'Himass', 'TanVuu'];
const STAGES = [
  'ALL',
  'PGS Group Stage',
  'PGS Grand Finals',
  'PUBG Nations Cup',
  'Handcam Audit Lab',
];

export function FilterHeader({
  selectedPlayer,
  selectedStage,
  onSelectPlayer,
  onSelectStage,
  visibleCount,
  onOpenTimeline,
}) {
  return (
    <header className="filter-header">
      <div>
        <h1 className="brand-title">#JusticeForHimassTanVuu</h1>
        <p className="brand-subtitle">60fps Telemetry Reels • {visibleCount} clip(s)</p>
      </div>

      <nav className="filter-controls" aria-label="Evidence clip filters">
        <div className="filter-group" role="group" aria-label="Filter by player">
          {PLAYERS.map((player) => (
            <button
              key={player}
              type="button"
              className="pill-btn"
              aria-pressed={selectedPlayer === player}
              onClick={() => onSelectPlayer(player)}
            >
              {player === 'ALL' ? 'All Players' : player}
            </button>
          ))}
        </div>

        <div className="filter-group" role="group" aria-label="Filter by stage">
          {STAGES.map((stage) => (
            <button
              key={stage}
              type="button"
              className="pill-btn"
              aria-pressed={selectedStage === stage}
              onClick={() => onSelectStage(stage)}
            >
              {stage === 'ALL' ? 'All Stages' : stage}
            </button>
          ))}
        </div>

        <button type="button" className="pill-btn timeline-btn" onClick={onOpenTimeline}>
          Sept 23, 2026 Timeline
        </button>
      </nav>
    </header>
  );
}
