import { describe, expect, it } from 'vitest';
import { evidenceSubmissionSchema } from '../schemas/submission.schema';

describe('evidenceSubmissionSchema — bug-reproduction unit tests', () => {
  it('rejects insecure javascript: or http:// URLs (regression guard)', () => {
    const httpResult = evidenceSubmissionSchema.safeParse({
      title: 'Valid title length',
      sourceUrl: 'http://insecure.example.com/file',
    });
    expect(httpResult.success).toBe(false);

    const xssUriResult = evidenceSubmissionSchema.safeParse({
      title: 'Valid title length',
      sourceUrl: 'javascript:alert(1)',
    });
    expect(xssUriResult.success).toBe(false);
  });

  it('accepts valid trimmed HTTPS evidence payload', () => {
    const result = evidenceSubmissionSchema.safeParse({
      title: '  Verified Match Screenshot  ',
      sourceUrl: 'https://cdn.example.com/evidence.png',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe('Verified Match Screenshot');
    }
  });
});
