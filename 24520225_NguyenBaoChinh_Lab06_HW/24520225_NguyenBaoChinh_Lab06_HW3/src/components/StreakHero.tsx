import { Flame, TrendingDown, ShieldAlert, RotateCcw } from 'lucide-react';
import type { RelegationDelta, StreakMetrics } from '../domain/streakEngine';

interface StreakHeroProps {
  metrics: StreakMetrics;
  delta: RelegationDelta;
  onSimulateMatch: (goalsFor: number, goalsAgainst: number, label: string) => void;
  onResetSeason: () => void;
}

export function StreakHero({
  metrics,
  delta,
  onSimulateMatch,
  onResetSeason,
}: StreakHeroProps) {
  return (
    <section className="card" aria-labelledby="streak-hero-heading">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <h1 id="streak-hero-heading" style={{ margin: 0, fontSize: '1.5rem' }}>
            Man Dan FC — Live Crisis & Relegation Tracker
          </h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)' }}>
            Real-time consecutive losing-streak counter & 2nd-from-bottom standings delta
          </p>
        </div>
        <span
          className={`pill ${metrics.currentLosingStreak >= 5 ? 'pill--danger' : metrics.currentLosingStreak >= 3 ? 'pill--warn' : 'pill--ok'}`}
          role="status"
          aria-live="polite"
        >
          <ShieldAlert size={15} aria-hidden="true" />
          Status: {metrics.crisisLevel.replace('_', ' ')}
        </span>
      </div>

      <div className="grid-3" style={{ marginBottom: '1rem' }}>
        <div className="stat-box">
          <p className="stat-label">Consecutive Losing Streak</p>
          <p className="stat-value" data-testid="losing-streak-count" style={{ color: metrics.currentLosingStreak > 0 ? 'var(--danger)' : 'var(--ok)' }}>
            <Flame size={26} aria-hidden="true" style={{ verticalAlign: '-3px', marginRight: '0.35rem' }} />
            {metrics.currentLosingStreak}
          </p>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem', color: 'var(--muted)' }}>
            Season worst: {metrics.longestLosingStreak} straight losses
          </p>
        </div>

        <div className="stat-box">
          <p className="stat-label">League Position</p>
          <p className="stat-value" data-testid="relegation-rank">
            {delta.rank} / {delta.totalTeams}
          </p>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem', color: delta.isSecondFromBottom ? '#fecaca' : 'var(--muted)' }}>
            {delta.isSecondFromBottom ? '2nd-from-bottom (Relegation Zone)' : delta.inRelegationZone ? 'In Relegation Zone' : 'Above Relegation Line'}
          </p>
        </div>

        <div className="stat-box">
          <p className="stat-label">Standings Delta to Safety</p>
          <p className="stat-value" data-testid="points-to-safety">
            <TrendingDown size={24} aria-hidden="true" style={{ verticalAlign: '-3px', marginRight: '0.35rem' }} />
            {delta.pointsToSafety === 0 ? 'LEVEL' : `-${delta.pointsToSafety} pts`}
          </p>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem', color: 'var(--muted)' }}>
            +{delta.pointsAboveBottom} pts above {delta.bottomClubName} • GD {delta.goalDifference >= 0 ? `+${delta.goalDifference}` : delta.goalDifference}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }} role="group" aria-label="Simulate live matchday results">
        <button
          type="button"
          className="btn btn--danger"
          onClick={() => onSimulateMatch(0, 2, 'Live Matchday Loss (0-2)')}
        >
          Record League Loss (0–2)
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => onSimulateMatch(1, 1, 'Live Matchday Draw (1-1)')}
        >
          Record League Draw (1–1)
        </button>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => onSimulateMatch(2, 1, 'Live Matchday Win (2-1)')}
        >
          Record League Win (2–1)
        </button>
        <button
          type="button"
          className="btn"
          onClick={onResetSeason}
        >
          <RotateCcw size={15} aria-hidden="true" /> Reset Seed
        </button>
      </div>
    </section>
  );
}
