import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router';
import { useAppealSlaTimer } from '../hooks/useAppealSlaTimer';
import AppealForm from './AppealForm';

function computeDisproportionalityMatrix(dossier) {
  if (!dossier) return null;
  const ratio = Number((dossier.banMonths / dossier.precedentAvgMonths).toFixed(2));
  const excessMonths = dossier.banMonths - dossier.precedentAvgMonths;
  const fairnessIndex = Math.max(0, Math.round(100 - ratio * dossier.severityScore * 5));
  const verdict = ratio >= 2 ? 'DISPROPORTIONATE (High Appeal Merit)' : 'PROPORTIONATE';
  return { ratio, excessMonths, fairnessIndex, verdict };
}

export default function DossierView() {
  const { playerID } = useParams();
  const [dossier, setDossier] = useState(null);
  const [appeals, setAppeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadDossier() {
      try {
        setLoading(true);
        setNotFound(false);
        setFetchError(null);
        const dossierRes = await fetch(`http://localhost:4001/api/dossiers/${playerID}`, {
          signal: controller.signal,
        });
        if (dossierRes.status === 404) {
          if (!controller.signal.aborted) {
            setNotFound(true);
            setDossier(null);
            setAppeals([]);
          }
          return;
        }
        if (!dossierRes.ok) {
          throw new Error(`HTTP ${dossierRes.status}`);
        }
        const dossierData = await dossierRes.json();
        const appealsRes = await fetch(`http://localhost:4001/api/appeals/${playerID}`, {
          signal: controller.signal,
        });
        const appealsData = appealsRes.ok ? await appealsRes.json() : [];
        if (!controller.signal.aborted) {
          setDossier(dossierData);
          setAppeals(Array.isArray(appealsData) ? appealsData : []);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error(err);
          setFetchError(err.message || 'Failed to load player dossier.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadDossier();
    return () => controller.abort();
  }, [playerID]);

  // Derived Matrix computed synchronously with useMemo
  const matrix = useMemo(() => computeDisproportionalityMatrix(dossier), [dossier]);
  const sla = useAppealSlaTimer(dossier?.slaDeadline);

  if (loading) {
    return (
      <p role="status" aria-busy="true">
        Loading dossier for {playerID}...
      </p>
    );
  }
  if (fetchError) {
    return (
      <div role="alert" className="not-found-box">
        Error loading dossier &quot;{playerID}&quot;: {fetchError}
      </div>
    );
  }
  if (notFound || !dossier) {
    return (
      <div role="alert" className="not-found-box">
        404: Player dossier &quot;{playerID}&quot; not found.
      </div>
    );
  }

  return (
    <div className="dossier-view">
      <header className="dossier-header">
        <h2>
          Dossier: {dossier.playerName} ({dossier.team})
        </h2>
        <div className="sla-badge" aria-live="polite">
          SLA Countdown: <strong>{sla.isExpired ? 'EXPIRED' : sla.formatted}</strong>
        </div>
      </header>

      <dl className="dossier-details">
        <div>
          <dt>Offense</dt>
          <dd>{dossier.offense}</dd>
        </div>
        <div>
          <dt>Current Ban</dt>
          <dd>{dossier.banMonths} months</dd>
        </div>
        <div>
          <dt>Precedent Average</dt>
          <dd>{dossier.precedentAvgMonths} months</dd>
        </div>
        <div>
          <dt>Severity Score</dt>
          <dd>{dossier.severityScore} / 10</dd>
        </div>
      </dl>

      {matrix && (
        <section className="matrix-card">
          <h3>Disproportionality Derived Matrix</h3>
          <dl className="dossier-details">
            <div>
              <dt>Disproportionality Ratio</dt>
              <dd>{matrix.ratio}x</dd>
            </div>
            <div>
              <dt>Excess Sanction</dt>
              <dd>+{matrix.excessMonths} months</dd>
            </div>
            <div>
              <dt>Fairness Index</dt>
              <dd>{matrix.fairnessIndex} / 100</dd>
            </div>
            <div>
              <dt>Tribunal Verdict</dt>
              <dd>{matrix.verdict}</dd>
            </div>
          </dl>
        </section>
      )}

      <AppealForm
        key={dossier.playerID}
        playerID={dossier.playerID}
        disabled={sla.isExpired}
        onSubmitted={(created) => setAppeals((prev) => [created, ...prev])}
      />

      {appeals.length > 0 && (
        <section className="appeals-history">
          <h3>Submitted Appeals History ({appeals.length})</h3>
          <ul className="appeals-list">
            {appeals.map((item) => (
              <li key={item._id} className="appeal-item">
                <div className="appeal-meta">
                  <strong>{item.representative}</strong> ({item.contactEmail})
                  <span>
                    {item.createdAt ? new Date(item.createdAt).toLocaleString('en-US') : 'Just now'}
                  </span>
                </div>
                <p className="appeal-justification">{item.justification}</p>
                <a href={item.evidenceUrl} target="_blank" rel="noreferrer">
                  {item.evidenceUrl}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
