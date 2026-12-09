import { z } from 'zod';
import { detectPromptInjection, sanitizeUntrustedText } from '../security/injectionDefense.js';

export const queryEvidenceSchema = z.object({
  player: z.enum(['ALL', 'Himass', 'TanVuu']).default('ALL'),
  caseCode: z.string().trim().max(32).optional(),
});

export const compareTimelineSchema = z.object({
  player: z.enum(['ALL', 'Himass', 'TanVuu']).default('ALL'),
  maxDeltaMs: z.number().min(0).max(50).default(5),
});

export const draftAppealSchema = z.object({
  player: z.enum(['Himass', 'TanVuu']),
  caseCode: z.string().regex(/^EVD-(HIM|TVU)-\d{3}$/, 'caseCode must match EVD-HIM-001 or EVD-TVU-002'),
  authorName: z
    .string()
    .trim()
    .min(2, 'Author name must be at least 2 characters')
    .max(60)
    .transform((v) => sanitizeUntrustedText(v, 60)),
  statement: z
    .string()
    .trim()
    .min(20, 'Appeal statement must be at least 20 characters')
    .max(500)
    .refine((v) => !detectPromptInjection(v).isSuspicious, {
      message: 'Blocked by Prompt-Injection Defense: suspicious directive detected.',
    })
    .transform((v) => sanitizeUntrustedText(v, 500)),
});

// JSON Schema chuẩn W3C WebMCP cho navigator.modelContext.registerTool()
export const WEBMCP_JSON_SCHEMAS = {
  queryEvidenceTelemetry: {
    type: 'object',
    properties: {
      player: { type: 'string', enum: ['ALL', 'Himass', 'TanVuu'], default: 'ALL' },
      caseCode: { type: 'string', description: 'Optional clip code like EVD-HIM-001' },
    },
    additionalProperties: false,
  },
  compareBanTimeline: {
    type: 'object',
    properties: {
      player: { type: 'string', enum: ['ALL', 'Himass', 'TanVuu'], default: 'ALL' },
      maxDeltaMs: { type: 'number', minimum: 0, maximum: 50, default: 5 },
    },
    additionalProperties: false,
  },
  draftCommunityAppeal: {
    type: 'object',
    required: ['player', 'caseCode', 'authorName', 'statement'],
    properties: {
      player: { type: 'string', enum: ['Himass', 'TanVuu'] },
      caseCode: { type: 'string', pattern: '^EVD-(HIM|TVU)-\\d{3}$' },
      authorName: { type: 'string', minLength: 2, maxLength: 60 },
      statement: { type: 'string', minLength: 20, maxLength: 500 },
    },
    additionalProperties: false,
  },
};
