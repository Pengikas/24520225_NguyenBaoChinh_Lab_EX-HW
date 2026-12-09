export function ConsentModal({ pendingPayload, onDecision }) {
  if (!pendingPayload) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-gate-title"
    >
      <div className="modal-box">
        <h2 id="consent-gate-title" style={{ color: '#fbbf24', marginBottom: '0.5rem' }}>
          Human-in-the-Loop Consent Gate
        </h2>
        <p style={{ fontSize: '0.86rem', marginBottom: '0.75rem', color: '#cbd5e1' }}>
          Tool <code>draftCommunityAppeal</code> requested a state mutation via{' '}
          <code>client.requestUserInteraction()</code>. Review the sanitized payload before committing:
        </p>

        <pre
          style={{
            background: '#060a12',
            padding: '0.75rem',
            borderRadius: '8px',
            fontSize: '0.78rem',
            overflowX: 'auto',
            marginBottom: '1rem',
          }}
        >
          {JSON.stringify(pendingPayload, null, 2)}
        </pre>

        <div className="btn-row" style={{ justifyContent: 'flex-end', marginBottom: 0 }}>
          <button type="button" className="btn btn-deny" onClick={() => onDecision(false)}>
            Deny Mutation
          </button>
          <button type="button" className="btn btn-approve" onClick={() => onDecision(true)}>
            Approve & Commit Appeal
          </button>
        </div>
      </div>
    </div>
  );
}
