const makeSvg = (title, bg) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="${bg}"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="28" font-weight="700">${title}</text>
    </svg>`
  )}`;

export const PHOTOS = [
  {
    id: '1',
    title: 'Match Replay Timestamp #01',
    category: 'evidence',
    capturedAt: '2026-11-12 19:42 UTC',
    description: 'Verified server-side replay frame showing player positioning.',
    src: makeSvg('Evidence #01 — Replay Frame', '#1e3a8a'),
  },
  {
    id: '2',
    title: 'Hardware Peripheral Audit #02',
    category: 'evidence',
    capturedAt: '2026-11-12 20:05 UTC',
    description: 'Referee inspection photo of sealed tournament peripherals.',
    src: makeSvg('Evidence #02 — Hardware Audit', '#0f766e'),
  },
  {
    id: '3',
    title: 'Main Stage Arena Wide Shot',
    category: 'venue',
    capturedAt: '2026-11-13 14:15 UTC',
    description: 'Full overview of the main stage and referee booths.',
    src: makeSvg('Venue #03 — Main Stage', '#4c1d95'),
  },
  {
    id: '4',
    title: 'Player Booth Setup Check',
    category: 'venue',
    capturedAt: '2026-11-13 15:00 UTC',
    description: 'Pre-match lighting and acoustic isolation check.',
    src: makeSvg('Venue #04 — Player Booth', '#7c2d12'),
  },
];
