import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as Sentry from '@sentry/react';
import {
  TRACE_PROPAGATION_TARGETS,
  trackCoreWebVitals,
  captureProductionException,
} from './observability';

vi.mock('@sentry/react', () => ({
  init: vi.fn(),
  browserTracingIntegration: vi.fn(() => ({ name: 'BrowserTracing' })),
  setMeasurement: vi.fn(),
  captureException: vi.fn(),
}));

describe('Homework 6 Observability Code Contract (src/lib/observability.ts)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('propagates traces to localhost and https://api.s3t-lab6.uit.edu.vn', () => {
    expect(TRACE_PROPAGATION_TARGETS).toContain('localhost');
    const regex = TRACE_PROPAGATION_TARGETS.find((t): t is RegExp => t instanceof RegExp);
    expect(regex).toBeDefined();
    expect(regex?.test('https://api.s3t-lab6.uit.edu.vn/v2/posts')).toBe(true);
    expect(regex?.test('https://evil.example.com/api')).toBe(false);
  });

  it('forwards LCP, INP, and CLS metrics to Sentry.setMeasurement', () => {
    trackCoreWebVitals({ name: 'LCP', value: 820 });
    trackCoreWebVitals({ name: 'INP', value: 48 });
    trackCoreWebVitals({ name: 'CLS', value: 0.01 });

    expect(Sentry.setMeasurement).toHaveBeenCalledWith('LCP', 820, 'millisecond');
    expect(Sentry.setMeasurement).toHaveBeenCalledWith('INP', 48, 'millisecond');
    expect(Sentry.setMeasurement).toHaveBeenCalledWith('CLS', 0.01, '');
  });

  it('captures production exceptions via Sentry.captureException', () => {
    vi.mocked(Sentry.captureException).mockReturnValueOnce('evt_test_123');
    const id = captureProductionException(new Error('Matchday feed timeout'), { streak: 6 });
    expect(Sentry.captureException).toHaveBeenCalledTimes(1);
    expect(id).toBe('evt_test_123');
  });
});
