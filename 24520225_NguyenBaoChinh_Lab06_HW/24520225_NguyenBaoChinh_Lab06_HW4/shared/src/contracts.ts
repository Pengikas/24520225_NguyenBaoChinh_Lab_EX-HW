import { z } from 'zod';

/**
 * Shared TypeScript Strict + Zod Contracts
 * Compliant with Part 2, Slide 30 API v2 Contracts for #JusticeForHimassTanVuu
 */

export const ALLOWED_MEDIA_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
] as const;

export const MAX_MEDIA_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const EVIDENCE_CATEGORIES = [
  'eyewitness',
  'document',
  'timeline',
  'statement',
  'community',
] as const;

export type EvidenceCategory = (typeof EVIDENCE_CATEGORIES)[number];

export const MediaSignRequestSchema = z.object({
  filename: z
    .string()
    .trim()
    .min(1, 'Filename is required')
    .max(180, 'Filename is too long'),
  contentType: z.enum(ALLOWED_MEDIA_MIME_TYPES, {
    errorMap: () => ({
      message:
        'Unsupported media type. Allowed: JPEG, PNG, WebP, GIF, MP4, WebM.',
    }),
  }),
  sizeBytes: z
    .number()
    .int()
    .positive('File size must be greater than 0 bytes')
    .max(MAX_MEDIA_SIZE_BYTES, 'File exceeds maximum 15 MB limit'),
  folder: z.enum(['posts', 'stories']).default('posts'),
});

export type MediaSignRequest = z.infer<typeof MediaSignRequestSchema>;

export const MediaSignResponseSchema = z.object({
  provider: z.enum(['cloudinary', 'r2', 's3', 'local-signed']),
  method: z.enum(['POST', 'PUT']),
  uploadUrl: z.string().url(),
  publicUrl: z.string().url(),
  objectKey: z.string().min(1),
  expiresAt: z.string().datetime(),
  fields: z.record(z.string(), z.string()),
});

export type MediaSignResponse = z.infer<typeof MediaSignResponseSchema>;

export const CommentSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  authorName: z.string().min(1),
  authorAvatar: z.string().url().optional(),
  body: z.string().min(1).max(600),
  createdAt: z.string(),
});

export type CommentDTO = z.infer<typeof CommentSchema>;

export const CreateCommentSchema = z.object({
  body: z
    .string()
    .trim()
    .min(2, 'Comment must be at least 2 characters')
    .max(600, 'Comment cannot exceed 600 characters'),
});

export type CreateCommentInput = z.infer<typeof CreateCommentSchema>;

export const CreatePostSchema = z.object({
  caption: z
    .string()
    .trim()
    .min(5, 'Evidence summary must be at least 5 characters')
    .max(2000, 'Evidence summary cannot exceed 2000 characters'),
  category: z.enum(EVIDENCE_CATEGORIES).default('eyewitness'),
  location: z
    .string()
    .trim()
    .max(120, 'Location cannot exceed 120 characters')
    .optional()
    .default(''),
  tags: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(40)
        .regex(/^[a-zA-Z0-9_-]+$/, 'Tags must be alphanumeric')
    )
    .max(6, 'Maximum 6 tags allowed')
    .default(['JusticeForHimassTanVuu']),
  mediaUrl: z.string().url('Valid signed media URL is required'),
  mediaType: z.enum(['image', 'video']).default('image'),
  mediaAlt: z
    .string()
    .trim()
    .min(3, 'Accessible image description (alt text) must be at least 3 characters')
    .max(240, 'Alt text cannot exceed 240 characters'),
  clientMutationId: z.string().min(8).max(80).optional(),
});

export type CreatePostInput = z.infer<typeof CreatePostSchema>;

export const PostDTOSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  authorName: z.string().min(1),
  authorEmail: z.string().email().optional(),
  authorAvatar: z.string().url().optional(),
  caption: z.string(),
  category: z.enum(EVIDENCE_CATEGORIES),
  location: z.string().default(''),
  tags: z.array(z.string()),
  mediaUrl: z.string().url(),
  mediaType: z.enum(['image', 'video']),
  mediaAlt: z.string(),
  likedBy: z.array(z.string()),
  likesCount: z.number().int().nonnegative(),
  comments: z.array(CommentSchema),
  verifiedEvidence: z.boolean().default(false),
  clientMutationId: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type PostDTO = z.infer<typeof PostDTOSchema>;

export const CreateStorySchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Story headline must be at least 3 characters')
    .max(90, 'Story headline cannot exceed 90 characters'),
  incidentLocation: z
    .string()
    .trim()
    .min(2, 'Incident location is required')
    .max(100, 'Location is too long'),
  mediaUrl: z.string().url('Valid signed media URL is required'),
  mediaAlt: z
    .string()
    .trim()
    .min(3, 'Accessible alt text is required')
    .max(200),
  severity: z.enum(['update', 'urgent', 'verified']).default('update'),
  clientMutationId: z.string().min(8).max(80).optional(),
});

export type CreateStoryInput = z.infer<typeof CreateStorySchema>;

export const StoryDTOSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  authorName: z.string().min(1),
  authorAvatar: z.string().url().optional(),
  title: z.string(),
  incidentLocation: z.string(),
  mediaUrl: z.string().url(),
  mediaAlt: z.string(),
  severity: z.enum(['update', 'urgent', 'verified']),
  clientMutationId: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type StoryDTO = z.infer<typeof StoryDTOSchema>;

export const AuthFormSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type AuthFormInput = z.infer<typeof AuthFormSchema>;

export const DevSignInSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, 'Display name must be at least 2 characters')
    .max(60, 'Display name is too long'),
  email: z.string().trim().email('Please enter a valid email address'),
});

export type DevSignInInput = z.infer<typeof DevSignInSchema>;

/**
 * Pusher Delta-Sync Event Contracts
 */
export const PUSHER_EVENTS = {
  POST_CREATED: 'post:created',
  POST_LIKED: 'post:liked',
  POST_COMMENTED: 'post:commented',
  POST_DELETED: 'post:deleted',
  STORY_CREATED: 'story:created',
} as const;

export interface PostLikedDelta {
  postId: string;
  likedBy: string[];
  likesCount: number;
  updatedAt: string;
}

export interface PostCommentedDelta {
  postId: string;
  comment: CommentDTO;
  updatedAt: string;
}

export interface PostDeletedDelta {
  postId: string;
}
