export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

export function logStderr(level: LogLevel, scope: string, message: string, meta?: unknown): void {
  const ts = new Date().toISOString();
  const suffix = meta !== undefined ? ` ${JSON.stringify(meta)}` : '';
  process.stderr.write(`[${ts}] [${level}] [${scope}] ${message}${suffix}\n`);
}
