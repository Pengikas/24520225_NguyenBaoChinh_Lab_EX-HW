export function CaseTimelineModal({ timeline, isOpen, onClose }) {
  if (!isOpen || !timeline) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="timeline-title">
      <div className="modal-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 id="timeline-title">{timeline.campaign} — Case Timeline</h2>
            <p className="brand-subtitle">
              Case ID: {timeline.caseId} • Ban Ruling: {timeline.banAnnouncementDate}
            </p>
          </div>
          <button type="button" className="pill-btn" onClick={onClose}>
            Close
          </button>
        </div>

        <ol className="timeline-list">
          {timeline.events.map((ev) => (
            <li key={`${ev.date}-${ev.phase}`} className="timeline-item">
              <strong>{ev.date} — {ev.title}</strong>
              <p className="reel-summary">{ev.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
