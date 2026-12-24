import { describe, it, expect } from 'vitest';
import {
  calculateStreakMetrics,
  computeRelegationDelta,
  applyMatchToStandings,
  FanReactionInputSchema,
  type MatchRecord,
} from './streakEngine';
import { INITIAL_MATCHES, INITIAL_STANDINGS } from './seedData';

describe('Man Dan FC Streak Engine — Edge-Case Regression Tests', () => {
  it('returns 0 streak and STABLE on empty match history', () => {
    const res = calculateStreakMetrics([]);
    expect(res.currentLosingStreak).toBe(0);
    expect(res.longestLosingStreak).toBe(0);
    expect(res.lastResult).toBeNull();
    expect(res.crisisLevel).toBe('STABLE');
  });

  it('ignores SCHEDULED and POSTPONED fixtures so they never break an active losing streak', () => {
    const matches: MatchRecord[] = [
      { id: '1', opponent: 'A', playedAt: '2026-12-01T15:00:00Z', goalsFor: 0, goalsAgainst: 1, status: 'FT', competition: 'LEAGUE', venue: 'HOME' },
      { id: '2', opponent: 'B', playedAt: '2026-12-08T15:00:00Z', goalsFor: 0, goalsAgainst: 2, status: 'FT', competition: 'LEAGUE', venue: 'AWAY' },
      { id: '3', opponent: 'C', playedAt: '2026-12-15T15:00:00Z', goalsFor: 0, goalsAgainst: 0, status: 'POSTPONED', competition: 'LEAGUE', venue: 'HOME' },
      { id: '4', opponent: 'D', playedAt: '2026-12-22T15:00:00Z', goalsFor: 0, goalsAgainst: 0, status: 'SCHEDULED', competition: 'LEAGUE', venue: 'AWAY' },
    ];
    const res = calculateStreakMetrics(matches);
    expect(res.currentLosingStreak).toBe(2);
    expect(res.totalFinishedMatches).toBe(2);
  });

  it('sorts out-of-order timestamps chronologically before computing consecutive streak', () => {
    const unsorted: MatchRecord[] = [
      { id: 'late-win', opponent: 'C', playedAt: '2026-12-20T15:00:00Z', goalsFor: 2, goalsAgainst: 1, status: 'FT', competition: 'LEAGUE', venue: 'HOME' },
      { id: 'early-loss-1', opponent: 'A', playedAt: '2026-12-01T15:00:00Z', goalsFor: 0, goalsAgainst: 3, status: 'FT', competition: 'LEAGUE', venue: 'AWAY' },
      { id: 'early-loss-2', opponent: 'B', playedAt: '2026-12-10T15:00:00Z', goalsFor: 1, goalsAgainst: 2, status: 'FT', competition: 'LEAGUE', venue: 'HOME' },
    ];
    const res = calculateStreakMetrics(unsorted);
    expect(res.currentLosingStreak).toBe(0);
    expect(res.longestLosingStreak).toBe(2);
    expect(res.lastResult).toBe('W');
  });

  it('resets current losing streak to 0 on a draw while preserving longestLosingStreak', () => {
    const withDraw: MatchRecord[] = [
      ...INITIAL_MATCHES,
      { id: 'm9', opponent: 'Draw FC', playedAt: '2026-12-29T15:00:00Z', goalsFor: 1, goalsAgainst: 1, status: 'FT', competition: 'LEAGUE', venue: 'HOME' },
    ];
    const res = calculateStreakMetrics(withDraw);
    expect(res.currentLosingStreak).toBe(0);
    expect(res.longestLosingStreak).toBe(6);
    expect(res.lastResult).toBe('D');
  });

  it('escalates crisisLevel to HISTORIC_COLLAPSE at 7 consecutive losses', () => {
    const sevenLosses: MatchRecord[] = [
      ...INITIAL_MATCHES,
      { id: 'm9', opponent: 'Metro Wanderers', playedAt: '2026-12-29T15:00:00Z', goalsFor: 0, goalsAgainst: 2, status: 'FT', competition: 'LEAGUE', venue: 'AWAY' },
    ];
    const res = calculateStreakMetrics(sevenLosses);
    expect(res.currentLosingStreak).toBe(7);
    expect(res.crisisLevel).toBe('HISTORIC_COLLAPSE');
  });

  it('excludes CUP matches when leagueOnly is enabled (default)', () => {
    const withCupWin: MatchRecord[] = [
      ...INITIAL_MATCHES,
      { id: 'cup1', opponent: 'Lower League FC', playedAt: '2026-12-23T19:00:00Z', goalsFor: 4, goalsAgainst: 0, status: 'FT', competition: 'CUP', venue: 'HOME' },
    ];
    expect(calculateStreakMetrics(withCupWin, { leagueOnly: true }).currentLosingStreak).toBe(6);
    expect(calculateStreakMetrics(withCupWin, { leagueOnly: false }).currentLosingStreak).toBe(0);
  });

  it('computes 2nd-from-bottom relegation delta accurately against safety and bottom club', () => {
    const delta = computeRelegationDelta(INITIAL_STANDINGS, 'man-dan-fc', 2);
    expect(delta.isSecondFromBottom).toBe(true);
    expect(delta.inRelegationZone).toBe(true);
    expect(delta.points).toBe(14);
    expect(delta.pointsToSafety).toBe(3); // 17 - 14
    expect(delta.pointsAboveBottom).toBe(2); // 14 - 12
  });

  it('updates standings immutably on a win and reduces pointsToSafety to 0', () => {
    const nextTable = applyMatchToStandings(INITIAL_STANDINGS, 'man-dan-fc', 3, 0);
    const delta = computeRelegationDelta(nextTable, 'man-dan-fc', 2);
    expect(delta.points).toBe(17);
    expect(delta.pointsToSafety).toBe(0);
  });

  it('validates fan reaction story inputs strictly with Zod', () => {
    const bad = FanReactionInputSchema.safeParse({
      fanName: 'A',
      mood: 'furious',
      headline: 'Bad',
      commentary: 'Short',
      matchTag: 'x',
    });
    expect(bad.success).toBe(false);
  });
});
