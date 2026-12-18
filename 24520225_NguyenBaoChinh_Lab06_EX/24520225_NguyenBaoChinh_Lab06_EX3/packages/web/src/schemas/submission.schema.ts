import { z } from 'zod';

export const evidenceSubmissionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Title must be at least 5 characters')
    .max(120, 'Title must not exceed 120 characters'),
  sourceUrl: z
    .string()
    .trim()
    .url('Source URL must be a valid https URL')
    .refine((val) => val.startsWith('https://'), 'Only HTTPS URLs are permitted'),
});

export type EvidenceSubmission = z.infer<typeof evidenceSubmissionSchema>;

export interface VerifiedItem extends EvidenceSubmission {
  id: string;
  verified: boolean;
}
