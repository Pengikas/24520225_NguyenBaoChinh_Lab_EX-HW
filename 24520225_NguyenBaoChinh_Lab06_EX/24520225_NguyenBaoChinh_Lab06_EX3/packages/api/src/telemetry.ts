export interface ErrorSpanEvent {
  traceId: string;
  service: string;
  operation: string;
  errorName: string;
  errorMessage: string;
  timestamp: string;
}

export function captureStructuredErrorSpan(
  traceId: string,
  operation: string,
  err: unknown
): ErrorSpanEvent {
  const errorName = err instanceof Error ? err.name : 'UnknownError';
  const errorMessage = err instanceof Error ? err.message : String(err);

  return {
    traceId,
    service: '@lab06/api',
    operation,
    errorName,
    errorMessage,
    timestamp: new Date().toISOString(),
  };
}
