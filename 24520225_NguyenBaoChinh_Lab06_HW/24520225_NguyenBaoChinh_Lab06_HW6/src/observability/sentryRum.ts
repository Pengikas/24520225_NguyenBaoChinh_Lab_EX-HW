import * as Sentry from '@sentry/react';
import { onCLS, onINP, onLCP, type Metric } from 'web-vitals';

export interface VitalReading {
  name: 'LCP' | 'INP' | 'CLS';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  recordedAt: string;
}

export interface RumTraceEvent {
  id: string;
  spanName: string;
  op: string;
  durationMs: number;
  status: 'ok' | 'degraded';
  timestamp: string;
  details: string;
}

type VitalListener = (reading: VitalReading) => void;
type TraceListener = (event: RumTraceEvent) => void;

const vitalListeners = new Set<VitalListener>();
const traceListeners = new Set<TraceListener>();
const latestVitals = new Map<'LCP' | 'INP' | 'CLS', VitalReading>();
const traceHistory: RumTraceEvent[] = [];

let sentryInitialized = false;

export function isSentryDsnConfigured(): boolean {
  return Boolean((import.meta.env.VITE_SENTRY_DSN as string | undefined)?.trim());
}

/**
 * YÊU CẦU BẮT BUỘC: Instrument @sentry/react với browserTracingIntegration()
 * và đo Core Web Vitals (LCP, INP, CLS) gửi telemetry vào Sentry RUM.
 */
export function initSentryRum(): void {
  if (sentryInitialized) return;
  sentryInitialized = true;

  const dsn = (import.meta.env.VITE_SENTRY_DSN as string | undefined)?.trim() || undefined;
  const environment =
    (import.meta.env.VITE_SENTRY_ENVIRONMENT as string | undefined) || 'development';
  const release =
    (import.meta.env.VITE_APP_RELEASE as string | undefined) || 'mandan-fc-tracker@1.0.0';
  const tracesSampleRate = Number(
    (import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE as string | undefined) ?? '1.0'
  );

  Sentry.init({
    dsn,
    environment,
    release,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate,
  });

  const handleVital = (metric: Metric) => {
    const name = metric.name as 'LCP' | 'INP' | 'CLS';
    const reading: VitalReading = {
      name,
      value: name === 'CLS' ? Number(metric.value.toFixed(4)) : Math.round(metric.value),
      rating: metric.rating,
      recordedAt: new Date().toISOString(),
    };

    latestVitals.set(name, reading);
    Sentry.setMeasurement(name.toLowerCase(), reading.value, name === 'CLS' ? '' : 'millisecond');
    Sentry.addBreadcrumb({
      category: 'web-vital',
      message: `${name}=${reading.value} (${reading.rating})`,
      level: reading.rating === 'poor' ? 'warning' : 'info',
    });

    vitalListeners.forEach((fn) => fn(reading));
  };

  onLCP(handleVital, { reportAllChanges: true });
  onINP(handleVital, { reportAllChanges: true });
  onCLS(handleVital, { reportAllChanges: true });
}

export function recordTracedInteraction<T>(
  spanName: string,
  op: string,
  details: string,
  fn: () => T
): T {
  const start = performance.now();
  return Sentry.startSpan({ name: spanName, op }, () => {
    const result = fn();
    const durationMs = Number((performance.now() - start).toFixed(2));
    const event: RumTraceEvent = {
      id: `span_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      spanName,
      op,
      durationMs,
      status: durationMs > 200 ? 'degraded' : 'ok',
      timestamp: new Date().toISOString(),
      details,
    };
    traceHistory.unshift(event);
    if (traceHistory.length > 20) traceHistory.pop();
    traceListeners.forEach((listener) => listener(event));
    return result;
  });
}

export function subscribeVitals(listener: VitalListener): () => void {
  vitalListeners.add(listener);
  latestVitals.forEach((v) => listener(v));
  return () => {
    vitalListeners.delete(listener);
  };
}

export function subscribeTraces(listener: TraceListener): () => void {
  traceListeners.add(listener);
  return () => {
    traceListeners.delete(listener);
  };
}

export function getInitialTraces(): RumTraceEvent[] {
  return traceHistory.slice();
}
