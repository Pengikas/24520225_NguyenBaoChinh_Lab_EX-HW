import { useMemo, useState } from 'react';
import { Activity } from 'lucide-react';
import {
  applyMatchToStandings,
  calculateStreakMetrics,
  computeRelegationDelta,
  type ClubStanding,
  type FanReactionInput,
  type FanReactionStory,
  type MatchRecord,
} from './domain/streakEngine';
import { INITIAL_MATCHES, INITIAL_STANDINGS, INITIAL_STORIES } from './domain/seedData';
import { recordTracedInteraction } from './observability/sentryRum';
import { StreakHero } from './components/StreakHero';
import { StandingsTable } from './components/StandingsTable';
import { FanReactionStories } from './components/FanReactionStories';
import { TelemetryPanel } from './components/TelemetryPanel';

export function App() {
  const [matches, setMatches] = useState<MatchRecord[]>(INITIAL_MATCHES);
  const [standings, setStandings] = useState<ClubStanding[]>(INITIAL_STANDINGS);
  const [stories, setStories] = useState<FanReactionStory[]>(INITIAL_STORIES);
  const [applaudedIds, setApplaudedIds] = useState<Set<string>>(() => new Set());
  const [spikeCount, setSpikeCount] = useState(0);

  const metrics = useMemo(() => calculateStreakMetrics(matches), [matches]);
  const delta = useMemo(() => computeRelegationDelta(standings, 'man-dan-fc', 2), [standings]);

  const handleSimulateMatch = (goalsFor: number, goalsAgainst: number, label: string) => {
    recordTracedInteraction('mandan.match.record', 'ui.action', label, () => {
      const nextMatch: MatchRecord = {
        id: `m_${Date.now()}`,
        opponent: 'Relegation Rival FC',
        playedAt: new Date(Date.now() + matches.length * 86_400_000).toISOString(),
        goalsFor,
        goalsAgainst,
        status: 'FT',
        competition: 'LEAGUE',
        venue: 'AWAY',
      };
      setMatches((prev) => [...prev, nextMatch]);
      setStandings((prev) => applyMatchToStandings(prev, 'man-dan-fc', goalsFor, goalsAgainst));
    });
  };

  const handleResetSeason = () => {
    recordTracedInteraction('mandan.season.reset', 'ui.action', 'Reset seed season state', () => {
      setMatches(INITIAL_MATCHES);
      setStandings(INITIAL_STANDINGS);
      setStories(INITIAL_STORIES);
    });
  };

  const handleAddStory = (input: FanReactionInput) => {
    recordTracedInteraction('mandan.story.publish', 'ui.submit', input.headline, () => {
      const next: FanReactionStory = {
        ...input,
        id: `story_${Date.now()}`,
        createdAt: new Date().toISOString(),
        applauseCount: 1,
      };
      setStories((prev) => [next, ...prev]);
    });
  };

  const handleToggleApplause = (storyId: string) => {
    recordTracedInteraction('mandan.story.applaud', 'ui.click', storyId, () => {
      const already = applaudedIds.has(storyId);
      setApplaudedIds((prev) => {
        const next = new Set(prev);
        if (already) next.delete(storyId);
        else next.add(storyId);
        return next;
      });
      setStories((prev) =>
        prev.map((s) =>
          s.id === storyId
            ? { ...s, applauseCount: Math.max(0, s.applauseCount + (already ? -1 : 1)) }
            : s
        )
      );
    });
  };

  const handleTrafficSpike = () => {
    recordTracedInteraction(
      'matchday.traffic.spike',
      'http.burst.simulation',
      'Processed 250 concurrent matchday fan telemetry events under peak load',
      () => {
        let checksum = 0;
        for (let i = 0; i < 250; i += 1) {
          checksum += calculateStreakMetrics(matches).currentLosingStreak + i;
        }
        setSpikeCount((c) => c + 1);
        return checksum;
      }
    );
  };

  return (
    <>
      <a href="#main-dashboard" className="skip-link">
        Skip to Man Dan FC Dashboard
      </a>

      <header className="navbar">
        <nav className="navbar-inner" aria-label="Primary navigation">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
            <Activity size={20} color="#38bdf8" aria-hidden="true" />
            <span>Man Dan FC • Streak & Observability</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="pill pill--ok">WCAG 2.2 AA</span>
            <span className="pill">Sentry RUM Active</span>
          </div>
        </nav>
      </header>

      <main id="main-dashboard" className="container">
        <StreakHero
          metrics={metrics}
          delta={delta}
          onSimulateMatch={handleSimulateMatch}
          onResetSeason={handleResetSeason}
        />

        <StandingsTable standings={standings} delta={delta} />

        <TelemetryPanel
          onTriggerTrafficSpike={handleTrafficSpike}
          spikeCount={spikeCount}
        />

        <FanReactionStories
          stories={stories}
          onAddStory={handleAddStory}
          onToggleApplause={handleToggleApplause}
          applaudedIds={applaudedIds}
        />
      </main>
    </>
  );
}
