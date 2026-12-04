export function EvidenceCard({ clip }) {
  return (
    <article className="evidence-card">
      <div className="evidence-card-header">
        <span className="evidence-card-id">{clip._id}</span>
        <div className="evidence-card-badges">
          {clip.player && (
            <span className="evidence-player-tag">{clip.player}</span>
          )}
          <span className="evidence-card-duration">{clip.duration}</span>
        </div>
      </div>
      <h3 className="evidence-card-title">{clip.title}</h3>
      {clip.match && (
        <p className="evidence-match-meta">{clip.match}</p>
      )}
      <p className="evidence-card-summary">{clip.summary}</p>
      <footer className="evidence-card-footer">
        <span>{clip.author}</span>
        <span className="evidence-card-tab">{clip.tab}</span>
      </footer>
    </article>
  );
}
