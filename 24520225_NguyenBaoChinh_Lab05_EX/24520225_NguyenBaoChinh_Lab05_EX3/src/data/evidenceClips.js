export const EVIDENCE_CLIPS = [
  {
    _id: 'clip-h01',
    player: 'Himass',
    title: 'Erangel Clutch — 60fps Handcam & Crosshair Telemetry',
    fps: 60,
    duration: '00:42',
    verdict: 'Verified clean — zero recoil anomaly',
  },
  {
    _id: 'clip-h02',
    player: 'Himass',
    title: 'Taego Long-Range DMR Spray — Mouse Tracking Audit',
    fps: 60,
    duration: '01:05',
    verdict: 'Verified clean — consistent micro-adjustments',
  },
  {
    _id: 'clip-t01',
    player: 'TanVuu',
    title: 'Miramar Smoke Spray — Audio Cue & Minimap Sync',
    fps: 60,
    duration: '00:51',
    verdict: 'Verified clean — callout precedes pre-fire by 320ms',
  },
  {
    _id: 'clip-t02',
    player: 'TanVuu',
    title: 'Vikendi LAN Handcam — Raw Input & Server-Tick Check',
    fps: 60,
    duration: '00:39',
    verdict: 'Verified clean — matches server tick logs',
  },
];

export async function queryClips(player = '') {
  const keyword = String(player).trim().toLowerCase();
  if (!keyword) return EVIDENCE_CLIPS;
  return EVIDENCE_CLIPS.filter((clip) =>
    clip.player.toLowerCase().includes(keyword)
  );
}
