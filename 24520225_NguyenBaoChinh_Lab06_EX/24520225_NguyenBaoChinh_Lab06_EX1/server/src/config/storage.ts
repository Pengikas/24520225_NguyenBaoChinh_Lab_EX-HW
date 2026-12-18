import { randomUUID } from 'node:crypto';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export const MAX_MEDIA_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const PRESIGNED_URL_EXPIRES_IN = 300; // <= 300s

export const ALLOWED_IMAGE_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIMES)[number];

const MIME_TO_EXT: Record<AllowedImageMime, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const s3Client = new S3Client({
  region: process.env.STORAGE_REGION ?? 'auto',
  endpoint: process.env.STORAGE_ENDPOINT,
  credentials: {
    accessKeyId: process.env.STORAGE_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY ?? '',
  },
});

export interface PresignedUploadResult {
  uploadUrl: string;
  mediaUrl: string;
  objectKey: string;
  expiresIn: number;
}

export async function createPresignedUploadUrl(
  authorUid: string,
  contentType: AllowedImageMime,
  byteSize: number
): Promise<PresignedUploadResult> {
  const bucket = process.env.STORAGE_BUCKET;
  const cdnBaseUrl = process.env.STORAGE_PUBLIC_CDN_URL;

  if (!bucket || !cdnBaseUrl) {
    throw new Error('Missing STORAGE_BUCKET or STORAGE_PUBLIC_CDN_URL');
  }

  const ext = MIME_TO_EXT[contentType];
  const objectKey = `uploads/${authorUid}/${Date.now()}-${randomUUID()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: objectKey,
    ContentType: contentType,
    ContentLength: byteSize,
  });

  const uploadUrl = await getSignedUrl(s3Client, command, {
    expiresIn: PRESIGNED_URL_EXPIRES_IN,
  });

  return {
    uploadUrl,
    mediaUrl: `${cdnBaseUrl.replace(/\/$/, '')}/${objectKey}`,
    objectKey,
    expiresIn: PRESIGNED_URL_EXPIRES_IN,
  };
}
