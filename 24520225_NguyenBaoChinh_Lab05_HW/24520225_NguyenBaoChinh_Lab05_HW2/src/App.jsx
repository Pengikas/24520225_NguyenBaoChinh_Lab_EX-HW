import { useCallback, useRef, useState } from 'react';
import { useWebMCPTools } from './hooks/useWebMCPTools.js';
import { EvidenceDashboard } from './components/EvidenceDashboard.jsx';
import { ChatCopilot } from './components/ChatCopilot.jsx';
import { ConsentModal } from './components/ConsentModal.jsx';

export default function App() {
  const [pendingConsent, setPendingConsent] = useState(null);
  const consentResolverRef = useRef(null);

  const requestInAppConsent = useCallback((payload) => {
    return new Promise((resolve) => {
      consentResolverRef.current = resolve;
      setPendingConsent(payload);
    });
  }, []);

  const handleConsentDecision = (approved) => {
    setPendingConsent(null);
    if (consentResolverRef.current) {
      consentResolverRef.current(approved);
      consentResolverRef.current = null;
    }
  };

  const {
    webMcpSupported,
    registeredTools,
    appeals,
    auditLog,
    executeQueryEvidence,
    executeCompareTimeline,
    executeDraftAppeal,
  } = useWebMCPTools({ requestInAppConsent });

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div>
          <h1>#JusticeForHimassTanVuu — Agentic WebMCP Evidence & Chat Copilot</h1>
          <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
            Dual-Interface Web App (Human UI + W3C WebMCP 2026 Imperative Tools) •{' '}
            <a href="/llms.txt" style={{ color: '#38bdf8' }}>/llms.txt</a> •{' '}
            <a href="/robots.txt" style={{ color: '#38bdf8' }}>/robots.txt</a>
          </p>
        </div>
        <span className="status-pill">
          {webMcpSupported ? 'navigator.modelContext: ACTIVE' : 'WebMCP Fallback Mode: ACTIVE'}
        </span>
      </header>

      <div className="tool-list" aria-label="Registered WebMCP tools">
        {registeredTools.map((t) => (
          <span key={t.name} className="tool-chip">
            {t.name} ({t.mode})
          </span>
        ))}
      </div>

      <main className="dual-grid">
        <EvidenceDashboard
          appeals={appeals}
          auditLog={auditLog}
          onDraftAppeal={executeDraftAppeal}
        />
        <ChatCopilot
          onQueryEvidence={executeQueryEvidence}
          onCompareTimeline={executeCompareTimeline}
          onDraftAppeal={executeDraftAppeal}
        />
      </main>

      <ConsentModal
        pendingPayload={pendingConsent}
        onDecision={handleConsentDecision}
      />
    </div>
  );
}
