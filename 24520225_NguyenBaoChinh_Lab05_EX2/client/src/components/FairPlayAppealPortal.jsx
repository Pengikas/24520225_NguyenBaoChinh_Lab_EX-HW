import { useMemo } from 'react';
import { Routes, Route, NavLink } from 'react-router';
import { useAppealSlaTimer } from '../hooks/useAppealSlaTimer';

const DOSSIER_DB = {
  Himass: {
    team: 'CERBERUS Esports',
    banMonths: 12,
    precedentMonths: 3,
    deadline: Date.now() + 48 * 60 * 60 * 1000,
  },
  TanVuu: {
    team: 'All Gamers Global',
    banMonths: 6,
    precedentMonths: 3,
    deadline: Date.now() + 24 * 60 * 60 * 1000,
  },
};

function computeMatrix(dossierData) {
  const ratio = Number((dossierData.banMonths / dossierData.precedentMonths).toFixed(2));
  const excessMonths = dossierData.banMonths - dossierData.precedentMonths;
  const verdict = ratio >= 2 ? 'DISPROPORTIONATE' : 'PROPORTIONATE';
  return { ratio, excessMonths, verdict };
}

function DossierView({ user }) {
  const dossierData = DOSSIER_DB[user];

  // Disproportionality Derived Matrix computation during render
  const matrix = useMemo(() => computeMatrix(dossierData), [dossierData]);
  const sla = useAppealSlaTimer(dossierData.deadline);

  return (
    <section className="dossier-card">
      <h2>Dossier: {user} ({dossierData.team})</h2>
      <p className="sla-badge" aria-live="polite">
        Appeal SLA Countdown: <strong>{sla.isExpired ? 'EXPIRED' : sla.formatted}</strong>
      </p>
      <dl className="metrics">
        <div><dt>Ban Duration</dt><dd>{dossierData.banMonths} months</dd></div>
        <div><dt>Precedent Avg</dt><dd>{dossierData.precedentMonths} months</dd></div>
        <div><dt>Disproportionality Ratio</dt><dd>{matrix.ratio}x</dd></div>
        <div><dt>Excess Months</dt><dd>+{matrix.excessMonths} months</dd></div>
        <div><dt>Verdict</dt><dd>{matrix.verdict}</dd></div>
      </dl>
    </section>
  );
}

export default function FairPlayAppealPortal() {
  return (
    <div className="portal-shell">
      <nav className="sub-nav" aria-label="Dossier navigation">
        <NavLink to="/dossier/himass" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          Himass
        </NavLink>
        <NavLink to="/dossier/tanvuu" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
          TanVuu
        </NavLink>
      </nav>

      <Routes>
        {/* Multi-Route Dossier routing for team members Himass & TanVuu */}
        <Route path="/dossier/himass" element={<DossierView user="Himass" />} />
        <Route path="/dossier/tanvuu" element={<DossierView user="TanVuu" />} />
      </Routes>
    </div>
  );
}
