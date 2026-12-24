import crypto from 'node:crypto';
import path from 'node:path';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v2 as cloudinary } from 'cloudinary';
import type { MediaSignRequest, MediaSignResponse } from '@justice/shared';
import { env } from '../config/env.js';

const TTL_SECONDS = 120;

function sanitizeObjectKey(folder: string, filename: string): string {
  const ext = path.extname(filename).toLowerCase().replace(/[^.a-z0-9]/g, '') || '.bin';
  const base = path
    .basename(filename, path.extname(filename))
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 48);
  const nonce = crypto.randomBytes(6).toString('hex');
  return `${folder}/${Date.now()}-${nonce}-${base}${ext}`;
}

export async function createSignedMediaUpload(
  input: MediaSignRequest,
  uid: string
): Promise<MediaSignResponse> {
  const objectKey = sanitizeObjectKey(input.folder, input.filename);
  const expiresAt = new Date(Date.now() + TTL_SECONDS * 1000).toISOString();

  // MODE 1: Cloudflare R2 / AWS S3 Presigned PUT URL
  if (
    (env.MEDIA_PROVIDER === 'r2' || env.MEDIA_PROVIDER === 's3') &&
    env.S3_BUCKET &&
    env.S3_ACCESS_KEY_ID &&
    env.S3_SECRET_ACCESS_KEY
  ) {
    const s3 = new S3Client({
      region: env.S3_REGION,
      endpoint: env.S3_ENDPOINT || undefined,
      credentials: {
        accessKeyId: env.S3_ACCESS_KEY_ID,
        secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      },
    });

    const command = new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: objectKey,
      ContentType: input.contentType,
      Metadata: { uploadedBy: uid },
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: TTL_SECONDS });
    const basePublic = env.S3_PUBLIC_BASE_URL.replace(/\/$/, '');

    return {
      provider: env.MEDIA_PROVIDER,
      method: 'PUT',
      uploadUrl,
      publicUrl: `${basePublic}/${objectKey}`,
      objectKey,
      expiresAt,
      fields: { 'Content-Type': input.contentType },
    };
  }

  // MODE 2: Cloudinary Signed Parameters (Native FormData POST)
  if (
    env.MEDIA_PROVIDER === 'cloudinary' &&
    env.CLOUDINARY_CLOUD_NAME &&
    env.CLOUDINARY_API_KEY &&
    env.CLOUDINARY_API_SECRET
  ) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = `justice-himass-tan-vuu/${input.folder}`;
    const publicId = objectKey.replace(/\.[^.]+$/, '').replace(/\//g, '_');

    const paramsToSign = { folder, public_id: publicId, timestamp };
    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      env.CLOUDINARY_API_SECRET
    );

    const resourceType = input.contentType.startsWith('video/') ? 'video' : 'image';
    return {
      provider: 'cloudinary',
      method: 'POST',
      uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`,
      publicUrl: `https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/upload/${folder}/${publicId}`,
      objectKey,
      expiresAt,
      fields: {
        api_key: env.CLOUDINARY_API_KEY,
        timestamp: String(timestamp),
        signature,
        folder,
        public_id: publicId,
      },
    };
  }

  // MODE 3: Local HMAC-SHA256 Signed Direct Upload (flat disk storage, short-lived TTL)
  const timestamp = String(Math.floor(Date.now() / 1000));
  const expUnix = String(Math.floor(Date.now() / 1000) + TTL_SECONDS);
  const payload = `${objectKey}:${input.contentType}:${timestamp}:${expUnix}:${uid}`;
  const signature = crypto
    .createHmac('sha256', env.LOCAL_SIGNING_SECRET)
    .update(payload)
    .digest('hex');

  const serverBase = env.PUBLIC_SERVER_URL.replace(/\/$/, '');
  return {
    provider: 'local-signed',
    method: 'POST',
    uploadUrl: `${serverBase}/api/v2/media/direct-upload`,
    publicUrl: `${serverBase}/uploads/${objectKey}`,
    objectKey,
    expiresAt,
    fields: {
      objectKey,
      contentType: input.contentType,
      timestamp,
      expiresAtUnix: expUnix,
      uid,
      signature,
    },
  };
}

export function verifyLocalSignedUpload(fields: {
  objectKey: string;
  contentType: string;
  timestamp: string;
  expiresAtUnix: string;
  uid: string;
  signature: string;
}): boolean {
  const now = Math.floor(Date.now() / 1000);
  if (Number(fields.expiresAtUnix) < now) return false;
  const payload = `${fields.objectKey}:${fields.contentType}:${fields.timestamp}:${fields.expiresAtUnix}:${fields.uid}`;
  const expected = crypto
    .createHmac('sha256', env.LOCAL_SIGNING_SECRET)
    .update(payload)
    .digest('hex');

  const a = Buffer.from(fields.signature);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
