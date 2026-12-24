import { z } from 'zod';

export type MatchStatus = 'FT' | 'SCHEDULED' | 'POSTPONED';
export type MatchOutcome = 'W' | 'D' | 'L';

export interface MatchRecord {
  id: string;
  opponent: string;
  playedAt: string; // ISO-8601
  goalsFor: number;
  goalsAgainst: number;
  status: MatchStatus;
  competition: 'LEAGUE' | 'CUP';
  venue: 'HOME' | 'AWAY';
}

export interface ClubStanding {
  id: string;
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
}

export interface StreakMetrics {
  currentLosingStreak: number;
  longestLosingStreak: number;
  totalFinishedMatches: number;
  lastResult: MatchOutcome | null;
  crisisLevel: 'STABLE' | 'WARNING' | 'CRITICAL' | 'HISTORIC_COLLAPSE';
}

export interface RelegationDelta {
  rank: number;
  totalTeams: number;
  isSecondFromBottom: boolean;
  inRelegationZone: boolean;
  points: number;
  goalDifference: number;
  safetyRank: number;
  safetyClubName: string;
  pointsToSafety: number; // Số điểm cần thêm để đuổi kịp vị trí an toàn (hạng 17)
  goalDiffToSafety: number;
  bottomClubName: string;
  pointsAboveBottom: number; // Khoảng cách điểm so với đội bét bảng (hạng 20)
}

export const FanReactionInputSchema = z.object({
  fanName: z
    .string()
    .trim()
    .min(2, 'Fan display name must be at least 2 characters')
    .max(50, 'Display name cannot exceed 50 characters'),
  mood: z.enum(['furious', 'heartbroken', 'hopeful', 'gallows-humor']),
  headline: z
    .string()
    .trim()
    .min(5, 'Reaction headline must be at least 5 characters')
    .max(110, 'Headline cannot exceed 110 characters'),
  commentary: z
    .string()
    .trim()
    .min(10, 'Post-match commentary must be at least 10 characters')
    .max(400, 'Commentary cannot exceed 400 characters'),
  matchTag: z.string().trim().min(2).max(40),
});

export type FanReactionInput = z.infer<typeof FanReactionInputSchema>;

export interface FanReactionStory extends FanReactionInput {
  id: string;
  createdAt: string;
  applauseCount: number;
}

export function deriveOutcome(goalsFor: number, goalsAgainst: number): MatchOutcome {
  if (goalsFor > goalsAgainst) return 'W';
  if (goalsFor < goalsAgainst) return 'L';
  return 'D';
}

/**
 * Tính chuỗi trận thua liên tiếp (streak-edge safe):
 * - Chỉ xét các trận đã kết thúc (status === 'FT') và đúng giải đấu nếu leagueOnly = true
 * - Tự động sắp xếp theo thời gian playedAt tăng dần (chống dữ liệu lệch thứ tự)
 * - Trận SCHEDULED / POSTPONED không làm gãy hoặc tăng chuỗi giả
 * - Hòa (D) hoặc Thắng (W) reset chuỗi hiện tại về 0 ngay lập tức
 */
export function calculateStreakMetrics(
  matches: readonly MatchRecord[],
  options: { leagueOnly?: boolean } = { leagueOnly: true }
): StreakMetrics {
  const leagueOnly = options.leagueOnly ?? true;
  const finished = matches
    .filter((m) => m.status === 'FT' && (!leagueOnly || m.competition === 'LEAGUE'))
    .slice()
    .sort((a, b) => Date.parse(a.playedAt) - Date.parse(b.playedAt));

  let current = 0;
  let longest = 0;
  let lastResult: MatchOutcome | null = null;

  for (const match of finished) {
    const outcome = deriveOutcome(match.goalsFor, match.goalsAgainst);
    lastResult = outcome;
    if (outcome === 'L') {
      current += 1;
      if (current > longest) longest = current;
    } else {
      current = 0;
    }
  }

  let crisisLevel: StreakMetrics['crisisLevel'] = 'STABLE';
  if (current >= 7) crisisLevel = 'HISTORIC_COLLAPSE';
  else if (current >= 5) crisisLevel = 'CRITICAL';
  else if (current >= 3) crisisLevel = 'WARNING';

  return {
    currentLosingStreak: current,
    longestLosingStreak: longest,
    totalFinishedMatches: finished.length,
    lastResult,
    crisisLevel,
  };
}

export function sortLeagueStandings(standings: readonly ClubStanding[]): ClubStanding[] {
  return standings.slice().sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const gdA = a.goalsFor - a.goalsAgainst;
    const gdB = b.goalsFor - b.goalsAgainst;
    if (gdB !== gdA) return gdB - gdA;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Tính vị trí xếp hạng & delta so với vị trí an toàn (hạng 17) và đội bét bảng (hạng 20)
 */
export function computeRelegationDelta(
  standings: readonly ClubStanding[],
  clubId = 'man-dan-fc',
  relegationSlots = 3
): RelegationDelta {
  const sorted = sortLeagueStandings(standings);
  const totalTeams = sorted.length;
  const idx = sorted.findIndex((c) => c.id === clubId);
  if (idx === -1 || totalTeams < relegationSlots + 1) {
    throw new Error(`Club "${clubId}" not found or insufficient teams in standings.`);
  }

  const club = sorted[idx]!;
  const rank = idx + 1;
  const safetyIdx = Math.max(0, totalTeams - relegationSlots - 1);
  const safetyClub = sorted[safetyIdx]!;
  const bottomClub = sorted[totalTeams - 1]!;

  const clubGd = club.goalsFor - club.goalsAgainst;
  const safetyGd = safetyClub.goalsFor - safetyClub.goalsAgainst;

  return {
    rank,
    totalTeams,
    isSecondFromBottom: rank === totalTeams - 1,
    inRelegationZone: rank > totalTeams - relegationSlots,
    points: club.points,
    goalDifference: clubGd,
    safetyRank: safetyIdx + 1,
    safetyClubName: safetyClub.name,
    pointsToSafety: Math.max(0, safetyClub.points - club.points),
    goalDiffToSafety: clubGd - safetyGd,
    bottomClubName: bottomClub.name,
    pointsAboveBottom: club.points - bottomClub.points,
  };
}

/**
 * Áp dụng kết quả 1 trận mới vào BXH cho Man Dan FC (immutable)
 */
export function applyMatchToStandings(
  standings: readonly ClubStanding[],
  clubId: string,
  goalsFor: number,
  goalsAgainst: number
): ClubStanding[] {
  const outcome = deriveOutcome(goalsFor, goalsAgainst);
  const ptsGain = outcome === 'W' ? 3 : outcome === 'D' ? 1 : 0;

  return standings.map((club) => {
    if (club.id !== clubId) return club;
    return {
      ...club,
      played: club.played + 1,
      won: club.won + (outcome === 'W' ? 1 : 0),
      drawn: club.drawn + (outcome === 'D' ? 1 : 0),
      lost: club.lost + (outcome === 'L' ? 1 : 0),
      goalsFor: club.goalsFor + goalsFor,
      goalsAgainst: club.goalsAgainst + goalsAgainst,
      points: club.points + ptsGain,
    };
  });
}
