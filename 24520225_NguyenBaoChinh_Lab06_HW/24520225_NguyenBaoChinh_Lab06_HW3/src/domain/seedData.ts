import type { ClubStanding, FanReactionStory, MatchRecord } from './streakEngine';

export const INITIAL_MATCHES: MatchRecord[] = [
  { id: 'm1', opponent: 'S3T United', playedAt: '2026-11-08T15:00:00Z', goalsFor: 2, goalsAgainst: 1, status: 'FT', competition: 'LEAGUE', venue: 'HOME' },
  { id: 'm2', opponent: 'Thu Duc Athletic', playedAt: '2026-11-15T15:00:00Z', goalsFor: 0, goalsAgainst: 3, status: 'FT', competition: 'LEAGUE', venue: 'AWAY' },
  { id: 'm3', opponent: 'Saigon Harbor FC', playedAt: '2026-11-22T17:30:00Z', goalsFor: 1, goalsAgainst: 2, status: 'FT', competition: 'LEAGUE', venue: 'HOME' },
  { id: 'm4', opponent: 'VNU Rangers', playedAt: '2026-11-29T15:00:00Z', goalsFor: 0, goalsAgainst: 4, status: 'FT', competition: 'LEAGUE', venue: 'AWAY' },
  { id: 'm5', opponent: 'Cyber Rovers', playedAt: '2026-12-06T15:00:00Z', goalsFor: 1, goalsAgainst: 3, status: 'FT', competition: 'LEAGUE', venue: 'HOME' },
  { id: 'm6', opponent: 'Ben Thanh City', playedAt: '2026-12-13T17:30:00Z', goalsFor: 0, goalsAgainst: 2, status: 'FT', competition: 'LEAGUE', venue: 'AWAY' },
  { id: 'm7', opponent: 'Landmark Albion', playedAt: '2026-12-20T15:00:00Z', goalsFor: 1, goalsAgainst: 2, status: 'FT', competition: 'LEAGUE', venue: 'HOME' },
  { id: 'm8', opponent: 'Metro Wanderers', playedAt: '2026-12-28T15:00:00Z', goalsFor: 0, goalsAgainst: 0, status: 'SCHEDULED', competition: 'LEAGUE', venue: 'AWAY' },
];

export const INITIAL_STANDINGS: ClubStanding[] = [
  { id: 'saigon-harbor', name: 'Saigon Harbor FC', played: 18, won: 6, drawn: 4, lost: 8, goalsFor: 22, goalsAgainst: 27, points: 22 },
  { id: 'cyber-rovers', name: 'Cyber Rovers', played: 18, won: 5, drawn: 5, lost: 8, goalsFor: 19, goalsAgainst: 26, points: 20 },
  { id: 'metro-wanderers', name: 'Metro Wanderers', played: 18, won: 5, drawn: 4, lost: 9, goalsFor: 18, goalsAgainst: 28, points: 19 },
  { id: 'landmark-albion', name: 'Landmark Albion', played: 18, won: 4, drawn: 5, lost: 9, goalsFor: 17, goalsAgainst: 29, points: 17 },
  { id: 'man-dan-fc', name: 'Man Dan FC', played: 18, won: 4, drawn: 2, lost: 12, goalsFor: 14, goalsAgainst: 34, points: 14 },
  { id: 'bottom-town', name: 'Bottom Town FC', played: 18, won: 3, drawn: 3, lost: 12, goalsFor: 11, goalsAgainst: 38, points: 12 },
];

export const INITIAL_STORIES: FanReactionStory[] = [
  {
    id: 'story-1',
    fanName: 'Minh Tri (North Stand)',
    mood: 'heartbroken',
    headline: '6 straight league defeats — midfield completely vanished after 60 mins',
    commentary: 'We conceded from another set-piece in the 84th minute. At 19th place (2nd from bottom), every single point against relegation rivals is now a cup final.',
    matchTag: 'MD18 vs Landmark',
    createdAt: '2026-12-20T17:15:00Z',
    applauseCount: 42,
  },
  {
    id: 'story-2',
    fanName: 'Linh Pham (Analytics Fan)',
    mood: 'gallows-humor',
    headline: 'At least our Sentry RUM dashboard stays green while our defense collapses',
    commentary: 'Goal difference is now -20, 3 points adrift of 17th place. Someone please check if our back four is running with stopWhen: isStepCount(0).',
    matchTag: 'MD18 Post-Match',
    createdAt: '2026-12-20T17:40:00Z',
    applauseCount: 68,
  },
  {
    id: 'story-3',
    fanName: 'Bao Chinh (Academy Watch)',
    mood: 'hopeful',
    headline: 'Start the U21 wingers against Metro Wanderers next week!',
    commentary: 'The academy kids created 3 clear chances in the final 15 minutes. One win pulls us level with safety if goal difference holds.',
    matchTag: 'Tactics Thread',
    createdAt: '2026-12-21T09:10:00Z',
    applauseCount: 29,
  },
];
