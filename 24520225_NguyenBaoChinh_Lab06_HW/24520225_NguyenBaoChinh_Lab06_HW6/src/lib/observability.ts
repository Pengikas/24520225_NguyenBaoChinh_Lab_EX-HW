import * as Sentry from '@sentry/react';

export const TRACE_PROPAGATION_TARGETS: (string | RegExp)[] = [
  'localhost',
  /^https:\/\/api\.s3t-lab6\.uit\.edu\.vn/,
];

let initialized = false;

/**
 * YÊU CẦU CODE CONTRACT (HW6 — Part 2, Slide 32):
 * Khởi tạo @sentry/react với browserTracingIntegration(), tracesSampleRate: 1.0,
 * và tracePropagationTargets cho localhost + api.s3t-lab6.uit.edu.vn.
 */
export function initObservability(): void {
  if (initialized) return;
  initialized = true;

  const dsn = (import.meta.env.VITE_SENTRY_DSN as string | undefined)?.trim() || undefined;
  const environment =
    (import.meta.env.VITE_SENTRY_ENVIRONMENT as string | undefined) || 'production';
  const release =
    (import.meta.env.VITE_APP_RELEASE as string | undefined) || 'mandan-fc-tracker@1.0.0';

  Sentry.init({
    dsn,
    environment,
    release,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: 1.0,
    tracePropagationTargets: TRACE_PROPAGATION_TARGETS,
  });
}

/**
 * YÊU CẦU CODE CONTRACT (HW6):
 * Track Core Web Vitals: LCP (< 2.5s), INP (< 200ms), and CLS (< 0.1)
 */
export function trackCoreWebVitals(metric: { name: string; value: number }): void {
  const unit = metric.name.toUpperCase() === 'CLS' ? '' : 'millisecond';
  Sentry.setMeasurement(metric.name, metric.value, unit);
}

/**
 * Báo cáo lỗi production (handled exception) tới Sentry RUM và trả về Event ID để hiển thị/kiểm chứng.
 */
export function captureProductionException(
  error: Error,
  context: Record<string, string | number> = {}
): string {
  const eventId = Sentry.captureException(error, { extra: context });
  return eventId || `local_evt_${Date.now()}`;
}
