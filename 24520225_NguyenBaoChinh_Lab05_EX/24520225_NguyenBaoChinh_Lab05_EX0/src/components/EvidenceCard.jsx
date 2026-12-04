export function EvidenceCard({ clip }) {
  return (
    <article className="evidence-card">
      <div className="evidence-card-header">
        <span className="evidence-card-id">{clip._id}</span>
        <span className="evidence-card-duration">{clip.duration}</span>
      </div>
      <h3 className="evidence-card-title">{clip.title}</h3>
      <p className="evidence-card-summary">{clip.summary}</p>
      <footer className="evidence-card-footer">
        <span>{clip.author}</span>
        <span className="evidence-card-tab">{clip.tab}</span>
      </footer>
    </article>
  );
}
