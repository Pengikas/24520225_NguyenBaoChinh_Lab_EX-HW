export function RecoilTelemetryHUD({ reel }) {
  const { telemetry } = reel;
  const badgeState =
    telemetry.fps >= 59.4 ? 'NOMINAL' : telemetry.fps >= 55 ? 'MARGINAL' : 'DESYNC';
  const marqueeText = [
    `CASE ${reel.caseCode}`,
    `PLAYER: ${reel.playerTag} (${reel.team})`,
    `STAGE: ${reel.tournamentStage}`,
    `CAPTURE: ${telemetry.fps} FPS HANDCAM`,
    `VERTICAL RECOIL: ${telemetry.verticalRecoilDeg}°/SHOT`,
    `SYNC OFFSET: ±${telemetry.syncOffsetMs}ms`,
    `WEAPON: ${telemetry.weapon} [${telemetry.optic}]`,
    'SEPT 23, 2026 BAN APPEAL ARCHIVE',
  ].join('  •  ');

  return (
    <section className="telemetry-hud" aria-label={`Recoil telemetry for ${reel.title}`}>
      <div className="hud-badges">
        <span
          className={`badge badge-status badge-status-${badgeState.toLowerCase()}`}
          aria-label={`Telemetry sync status: ${badgeState}`}
        >
          {badgeState}
        </span>
        <span className="badge">{reel.playerTag}</span>
        <span className="badge badge-stage">{reel.tournamentStage}</span>
        <span className="badge">{reel.matchDate}</span>
      </div>

      <h2 className="reel-title">{reel.title}</h2>
      <p className="reel-summary">{reel.summary}</p>

      <div className="telemetry-metrics">
        <div className="metric-box">
          <span className="metric-label">Capture Rate</span>
          <span className="metric-value">{telemetry.fps} fps</span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Vertical Recoil</span>
          <span className="metric-value">{telemetry.verticalRecoilDeg}°</span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Sync Offset</span>
          <span className="metric-value">{telemetry.syncOffsetMs} ms</span>
        </div>
      </div>

      <div className="marquee-viewport" aria-label="Telemetry marquee">
        <div className="marquee-track">{marqueeText}</div>
      </div>
    </section>
  );
}
