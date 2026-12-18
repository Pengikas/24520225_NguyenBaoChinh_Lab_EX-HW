import { timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function sanitizeTextAgainstXss(raw: string): string {
  return raw.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

/**
 * Constant-time token comparison ngăn timing attack cho CSRF / session token
 */
export function verifyTokenConstantTime(provided: string, expected: string): boolean {
  const bufA = Buffer.from(provided, 'utf8');
  const bufB = Buffer.from(expected, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export const sessionRequestSchema = z.object({
  userId: z.string().uuid(),
  csrfToken: z.string().min(32),
  comment: z.string().trim().min(1).max(1000),
});

export type SessionRequestPayload = z.infer<typeof sessionRequestSchema>;
