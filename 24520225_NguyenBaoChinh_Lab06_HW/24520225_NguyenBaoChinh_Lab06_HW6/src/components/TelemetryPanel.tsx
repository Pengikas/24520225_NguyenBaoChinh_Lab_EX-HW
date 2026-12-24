import { useEffect, useState } from 'react';
import { Activity, Zap } from 'lucide-react';
import {
  getInitialTraces,
  isSentryDsnConfigured,
  subscribeTraces,
  subscribeVitals,
  type RumTraceEvent,
  type VitalReading,
} from '../observability/sentryRum';

interface TelemetryPanelProps {
  onTriggerTrafficSpike: () => void;
  spikeCount: number;
}

export function TelemetryPanel({ onTriggerTrafficSpike, spikeCount }: TelemetryPanelProps) {
  const [vitals, setVitals] = useState<Partial<Record<'LCP' | 'INP' | 'CLS', VitalReading>>>({});
  const [traces, setTraces] = useState<RumTraceEvent[]>(() => getInitialTraces());

  useEffect(() => {
    const unsubVitals = subscribeVitals((reading) => {
      setVitals((prev) => ({ ...prev, [reading.name]: reading }));
    });
    const unsubTraces = subscribeTraces((ev) => {
      setTraces((prev) => [ev, ...prev].slice(0, 8));
    });
    return () => {
      unsubVitals();
      unsubTraces();
    };
  }, []);

  const renderVital = (name: 'LCP' | 'INP' | 'CLS', unit: string, budget: string) => {
    const item = vitals[name];
    return (
      <div className="stat-box" data-testid={`vital-${name.toLowerCase()}`}>
        <p className="stat-label">
          Core Web Vital: <strong>{name}</strong> (Target {budget})
        </p>
        <p className="stat-value" style={{ fontSize: '1.6rem' }}>
          {item ? `${item.value}${unit}` : 'Measuring...'}
        </p>
        <span className={`pill ${item?.rating === 'poor' ? 'pill--danger' : item?.rating === 'needs-improvement' ? 'pill--warn' : 'pill--ok'}`}>
          {item ? item.rating.toUpperCase() : 'INSTRUMENTED'}
        </span>
      </div>
    );
  };

  return (
    <section className="card" aria-labelledby="telemetry-heading">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', marginBottom: '0.9rem' }}>
        <div>
          <h2 id="telemetry-heading" style={{ margin: 0, fontSize: '1.15rem' }}>
            <Activity size={18} aria-hidden="true" style={{ verticalAlign: '-3px', marginRight: '0.4rem' }} />
            Sentry RUM & Core Web Vitals Observability
          </h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--muted)' }}>
            <code>@sentry/react</code> + <code>browserTracingIntegration()</code> •{' '}
            {isSentryDsnConfigured() ? 'Sentry Cloud DSN Active' : 'Local RUM Telemetry Active (Set VITE_SENTRY_DSN for Cloud)'}
          </p>
        </div>

        <button
          type="button"
          className="btn btn--primary"
          onClick={onTriggerTrafficSpike}
        >
          <Zap size={16} aria-hidden="true" /> Simulate Matchday Traffic Spike ({spikeCount})
        </button>
      </div>

      <div className="grid-3" style={{ marginBottom: '1rem' }}>
        {renderVital('LCP', ' ms', '<= 2500 ms')}
        {renderVital('INP', ' ms', '<= 200 ms')}
        {renderVital('CLS', '', '<= 0.10')}
      </div>

      <div>
        <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.95rem', color: 'var(--muted)' }}>
          Recent Sentry Browser Tracing Spans
        </h3>
        {traces.length === 0 ? (
          <p style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
            Trigger a match update or matchday traffic spike to record traced spans.
          </p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }} data-testid="sentry-trace-list">
            {traces.map((t) => (
              <li
                key={t.id}
                style={{
                  padding: '0.5rem 0.75rem',
                  marginBottom: '0.4rem',
                  borderRadius: '0.5rem',
                  background: 'var(--surface-alt)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  fontSize: '0.84rem',
                }}
              >
                <span>
                  <strong>{t.spanName}</strong> (<code>{t.op}</code>) — {t.details}
                </span>
                <span className={`pill ${t.status === 'ok' ? 'pill--ok' : 'pill--warn'}`}>
                  {t.durationMs} ms
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
