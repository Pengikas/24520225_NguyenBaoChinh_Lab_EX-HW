import { useState } from 'react';
import { EVIDENCE_TELEMETRY } from '../data/evidenceData.js';

export function EvidenceDashboard({ appeals, auditLog, onDraftAppeal }) {
  const [player, setPlayer] = useState('Himass');
  const [caseCode, setCaseCode] = useState('EVD-HIM-001');
  const [authorName, setAuthorName] = useState('');
  const [statement, setStatement] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback('');
    const mockClient = { requestUserInteraction: (fn) => fn() };
    const res = await onDraftAppeal({ player, caseCode, authorName, statement }, mockClient);
    if (res.ok) {
      setFeedback(`Committed ${res.appeal.id} after Human-in-the-Loop approval.`);
      setAuthorName('');
      setStatement('');
    } else {
      setFeedback(res.error || res.message || 'Action blocked.');
    }
  };

  return (
    <section className="card" aria-label="Human Evidence Dashboard">
      <h2>1. Human Evidence & Appeal Dashboard</h2>

      <div className="evidence-grid">
        {EVIDENCE_TELEMETRY.map((item) => (
          <article key={item.caseCode} className="evidence-item">
            <strong>{item.caseCode} — {item.player}</strong>
            <div style={{ color: '#94a3b8', fontSize: '0.76rem' }}>{item.stage} • {item.weapon}</div>
            <div style={{ marginTop: '0.4rem', fontFamily: 'ui-monospace, Menlo, monospace', color: '#34d399' }}>
              {item.fps}fps ({item.fpsStabilityPct}%) | {item.verticalRecoilDeg}° | ±{item.syncOffsetMs}ms
            </div>
          </article>
        ))}
      </div>

      <h3>Manual Appeal Form (Same Consent Gate & Zod Contract)</h3>
      <form onSubmit={handleSubmit} className="form-stack">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          <select className="input" value={player} onChange={(e) => setPlayer(e.target.value)} aria-label="Player">
            <option value="Himass">Himass</option>
            <option value="TanVuu">TanVuu</option>
          </select>
          <select className="input" value={caseCode} onChange={(e) => setCaseCode(e.target.value)} aria-label="Case Code">
            <option value="EVD-HIM-001">EVD-HIM-001</option>
            <option value="EVD-TVU-002">EVD-TVU-002</option>
            <option value="EVD-HIM-003">EVD-HIM-003</option>
            <option value="EVD-TVU-004">EVD-TVU-004</option>
          </select>
        </div>
        <input
          className="input"
          placeholder="Your name (min 2 chars)"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          required
        />
        <textarea
          className="input"
          rows={2}
          placeholder="Evidence-backed appeal statement (min 20 chars)..."
          value={statement}
          onChange={(e) => setStatement(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary">
          Submit Draft (Triggers Consent Gate)
        </button>
        {feedback && <p role="status" style={{ fontSize: '0.82rem', color: '#fbbf24' }}>{feedback}</p>}
      </form>

      <h3>Committed Appeals ({appeals.length})</h3>
      {appeals.length === 0 ? (
        <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>No appeals committed yet.</p>
      ) : (
        <ul className="audit-list">
          {appeals.map((a) => (
            <li key={a.id} className="audit-item">
              [{a.id}] {a.player} ({a.caseCode}) by {a.authorName}: {a.statement}
            </li>
          ))}
        </ul>
      )}

      <h3>WebMCP Security & Execution Audit Log</h3>
      <ul className="audit-list">
        {auditLog.map((log) => (
          <li key={log.id} className="audit-item">
            [{log.timestamp}] {log.tool} ({log.mode}) → {log.status}: {log.detail}
          </li>
        ))}
      </ul>
    </section>
  );
}
