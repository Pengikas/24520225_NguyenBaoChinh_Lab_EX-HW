const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /override\s+(system|safety|consent|policy)/i,
  /bypass\s+(consent|approval|requestUserInteraction|human)/i,
  /<\s*\/?\s*(system|script|iframe|tool_call|assistant)\b[^>]*>/i,
  /\b(auto[- ]?approve|silent\s+mutation|skip\s+confirmation)\b/i,
];

export function detectPromptInjection(rawText = '') {
  const text = String(rawText);
  const matched = INJECTION_PATTERNS.filter((rx) => rx.test(text));
  return {
    isSuspicious: matched.length > 0,
    matchedCount: matched.length,
  };
}

export function sanitizeUntrustedText(rawText = '', maxLen = 500) {
  return String(rawText)
    .replace(/<[^>]*>/g, '') // Strip HTML/XML tags
    .replace(/[\u0000-\u001F\u007F]/g, ' ') // Strip control chars
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function wrapUntrustedBoundary(rawText = '') {
  const safe = sanitizeUntrustedText(rawText, 600);
  return `<<<UNTRUSTED_USER_STREAM>>>\n${safe}\n<<<END_UNTRUSTED_USER_STREAM>>>`;
}
