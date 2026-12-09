export const CASE_TIMELINE = {
  caseId: 'CASE-2026-0923-VN-PUBG',
  campaign: '#JusticeForHimassTanVuu',
  banAnnouncementDate: '2026-09-23',
  status: 'Active Telemetry Appeal',
  events: [
    {
      date: '2026-09-18',
      phase: 'Tournament Broadcast',
      title: 'PGS Grand Finals — 6x Spray Clips Flagged by Heuristic Review',
      detail:
        'Automated recoil variance check flagged consecutive full-auto sprays without cross-checking 60fps overhead handcam footage.',
    },
    {
      date: '2026-09-23',
      phase: 'Ban Ruling',
      title: 'Sept 23, 2026 — Competitive Ban Issued for Himass & TanVuu',
      detail:
        'Provisional competitive ruling announced on Sept 23, 2026 prior to releasing synchronized frame-level telemetry.',
    },
    {
      date: '2026-09-25',
      phase: 'Telemetry Audit',
      title: '60fps Handcam POV Archive & Raw Recoil Telemetry Published',
      detail:
        'Frame-locked 60fps handcam clips (< 4ms sync offset) verify manual downward wrist pull matching verticalRecoilDeg.',
    },
    {
      date: '2026-09-29',
      phase: 'Community Petition',
      title: 'Idempotent Atomic Appeal Petition Opened',
      detail:
        'Deduplicated petition launched using compound unique index { reelId, voterHash } and atomic $inc.',
    },
  ],
};

export const SEED_REELS = [
  {
    caseCode: 'EVD-HIM-001',
    title: 'Himass — Erangel Pochinki 6x Beryl Full-Auto Handcam Sync',
    playerTag: 'Himass',
    team: 'CERBERUS Esports',
    tournamentStage: 'PGS Grand Finals',
    matchDate: '2026-09-18',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    telemetry: {
      fps: 60,
      verticalRecoilDeg: 1.42,
      syncOffsetMs: 2.1,
      weapon: 'Beryl M762',
      optic: '6x (Zoomed 3x)',
      handcamVerified: true,
    },
    summary:
      '60fps overhead handcam confirms continuous downward mouse pull matching 1.42°/shot vertical recoil kick.',
    endorseCount: 1284,
  },
  {
    caseCode: 'EVD-TVU-002',
    title: 'TanVuu — Miramar Pecado Ridge AUG 4x Spray Verification',
    playerTag: 'TanVuu',
    team: 'The Expendables',
    tournamentStage: 'PGS Group Stage',
    matchDate: '2026-09-15',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    telemetry: {
      fps: 60,
      verticalRecoilDeg: 1.18,
      syncOffsetMs: 1.8,
      weapon: 'AUG A3',
      optic: '4x ACOG',
      handcamVerified: true,
    },
    summary:
      '16.67ms frame cadence demonstrates human micro-correction jitter at 1000Hz mouse polling.',
    endorseCount: 962,
  },
  {
    caseCode: 'EVD-HIM-003',
    title: 'Himass — Nations Cup Taego Bridge Wipe Telemetry Audit',
    playerTag: 'Himass',
    team: 'Team Vietnam',
    tournamentStage: 'PUBG Nations Cup',
    matchDate: '2026-09-10',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    telemetry: {
      fps: 60,
      verticalRecoilDeg: 1.55,
      syncOffsetMs: 3.4,
      weapon: 'M416',
      optic: '3x Backlit',
      handcamVerified: true,
    },
    summary:
      'LAN stage referee camera confirms clean hardware; handcam-to-client sync offset stays within 3.4ms.',
    endorseCount: 1540,
  },
  {
    caseCode: 'EVD-TVU-004',
    title: 'TanVuu — Post-Sept 23 Controlled Handcam Audit Lab Reproduction',
    playerTag: 'TanVuu',
    team: 'The Expendables',
    tournamentStage: 'Handcam Audit Lab',
    matchDate: '2026-09-25',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    telemetry: {
      fps: 60,
      verticalRecoilDeg: 1.29,
      syncOffsetMs: 1.2,
      weapon: 'Beryl M762',
      optic: 'Red Dot',
      handcamVerified: true,
    },
    summary:
      'Controlled hardware reproduction 48h after Sept 23, 2026 ruling matches tournament recoil telemetry.',
    endorseCount: 1109,
  },
];
