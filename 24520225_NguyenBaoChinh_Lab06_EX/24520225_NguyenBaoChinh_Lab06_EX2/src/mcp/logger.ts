export function logStderr(level: 'INFO' | 'WARN' | 'ERROR', message: string, meta?: unknown): void {
  const timestamp = new Date().toISOString();
  const suffix = meta !== undefined ? ` ${JSON.stringify(meta)}` : '';
  process.stderr.write(`[${timestamp}] [${level}] ${message}${suffix}\n`);
}
