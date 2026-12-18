import { describe, expect, it } from 'vitest';
import {
  sanitizeTextAgainstXss,
  verifyTokenConstantTime,
} from '../security';
import { captureStructuredErrorSpan } from '../telemetry';

describe('API security & telemetry — bug-reproduction unit tests', () => {
  it('neutralizes injected <script> payloads against XSS', () => {
    const unsafe = `<script>alert("xss")</script>`;
    const safe = sanitizeTextAgainstXss(unsafe);
    expect(safe).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
  });

  it('safely compares CSRF tokens of equal and unequal lengths without throwing', () => {
    const token = 'a'.repeat(32);
    expect(verifyTokenConstantTime(token, token)).toBe(true);
    expect(verifyTokenConstantTime('short', token)).toBe(false);
    expect(verifyTokenConstantTime('b'.repeat(32), token)).toBe(false);
  });

  it('produces structured error tracing spans for observability', () => {
    const span = captureStructuredErrorSpan('trace-123', 'POST /posts', new Error('DB timeout'));
    expect(span.traceId).toBe('trace-123');
    expect(span.errorMessage).toBe('DB timeout');
  });
});
