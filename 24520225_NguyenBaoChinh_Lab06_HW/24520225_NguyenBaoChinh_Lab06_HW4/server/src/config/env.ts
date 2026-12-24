import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5050),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  MONGODB_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/justice_himass_tan_vuu'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  MEDIA_PROVIDER: z.enum(['cloudinary', 'r2', 's3', 'local-signed']).default('local-signed'),
  PUBLIC_SERVER_URL: z.string().url().default('http://localhost:5050'),
  LOCAL_SIGNING_SECRET: z.string().min(8).default('dev-local-hmac-signing-secret'),

  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),

  S3_BUCKET: z.string().optional().default(''),
  S3_REGION: z.string().optional().default('auto'),
  S3_ENDPOINT: z.string().optional().default(''),
  S3_ACCESS_KEY_ID: z.string().optional().default(''),
  S3_SECRET_ACCESS_KEY: z.string().optional().default(''),
  S3_PUBLIC_BASE_URL: z.string().optional().default(''),

  FIREBASE_PROJECT_ID: z.string().optional().default(''),
  FIREBASE_SERVICE_ACCOUNT_JSON: z.string().optional().default(''),
  ALLOW_DEV_BEARER_AUTH: z
    .string()
    .optional()
    .default('true')
    .transform((v) => v === 'true'),
  DEV_JWT_SECRET: z.string().min(8).default('dev-bearer-token-secret'),

  PUSHER_APP_ID: z.string().optional().default(''),
  PUSHER_KEY: z.string().optional().default(''),
  PUSHER_SECRET: z.string().optional().default(''),
  PUSHER_CLUSTER: z.string().optional().default('ap1'),
  PUSHER_CHANNEL: z.string().optional().default('justice-feed'),
});

export const env = EnvSchema.parse(process.env);
