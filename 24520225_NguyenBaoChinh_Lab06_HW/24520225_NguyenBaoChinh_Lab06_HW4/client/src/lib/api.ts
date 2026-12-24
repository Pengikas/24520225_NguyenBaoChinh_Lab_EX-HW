import {
  MediaSignResponseSchema,
  type CreatePostInput,
  type CreateStoryInput,
  type MediaSignRequest,
  type MediaSignResponse,
  type PostDTO,
  type StoryDTO,
  type PostLikedDelta,
  type PostCommentedDelta,
} from '@justice/shared';

// Strictly /api/v2/* endpoints via configured backend base URL
const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:5050').replace(
  /\/$/,
  ''
);

export class ApiHttpError extends Error {
  public readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const reqHeaders = new Headers(headers);
  if (!reqHeaders.has('Content-Type') && rest.body) {
    reqHeaders.set('Content-Type', 'application/json');
  }
  if (token) {
    reqHeaders.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: reqHeaders,
  });

  const data = (await res.json().catch(() => ({}))) as { message?: string };
  if (!res.ok) {
    throw new ApiHttpError(
      res.status,
      data.message || `HTTP ${res.status}: Request failed`
    );
  }
  return data as T;
}

export async function fetchPosts(): Promise<PostDTO[]> {
  const data = await apiFetch<{ items: PostDTO[] }>('/api/v2/posts');
  return data.items;
}

export async function fetchStories(): Promise<StoryDTO[]> {
  const data = await apiFetch<{ items: StoryDTO[] }>('/api/v2/stories');
  return data.items;
}

export async function requestDevBearerToken(payload: {
  displayName: string;
  email: string;
}): Promise<{
  token: string;
  user: { uid: string; name: string; email: string; authProvider: 'dev-bearer' };
}> {
  return apiFetch('/api/v2/auth/dev-token', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function signMediaUpload(
  payload: MediaSignRequest,
  token: string | null
): Promise<MediaSignResponse> {
  const raw = await apiFetch<unknown>('/api/v2/media/sign', {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  });
  return MediaSignResponseSchema.parse(raw);
}

/**
 * Native browser FormData upload with real-time upload progress bar (XMLHttpRequest).
 * Supports both POST FormData (Cloudinary / local-signed) and PUT presigned URL (R2 / S3).
 */
export function uploadMediaWithProgress(
  file: File,
  signed: MediaSignResponse,
  onProgress: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(signed.method, signed.uploadUrl, true);

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        const percent = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(percent);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        try {
          const parsed = JSON.parse(xhr.responseText) as {
            secure_url?: string;
            publicUrl?: string;
          };
          resolve(parsed.secure_url || parsed.publicUrl || signed.publicUrl);
        } catch {
          resolve(signed.publicUrl);
        }
      } else {
        reject(new Error(`Direct upload failed with HTTP ${xhr.status}`));
      }
    });

    xhr.addEventListener('error', () => reject(new Error('Network error during media upload')));
    xhr.addEventListener('abort', () => reject(new Error('Media upload aborted')));

    if (signed.method === 'PUT') {
      xhr.setRequestHeader('Content-Type', file.type);
      xhr.send(file);
      return;
    }

    const formData = new FormData();
    for (const [key, value] of Object.entries(signed.fields)) {
      formData.append(key, value);
    }
    formData.append('file', file);
    xhr.send(formData);
  });
}

export async function createPost(
  payload: CreatePostInput,
  token: string | null
): Promise<PostDTO> {
  return apiFetch<PostDTO>('/api/v2/posts', {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  });
}

export async function toggleLikePost(
  postId: string,
  token: string | null
): Promise<PostLikedDelta> {
  return apiFetch<PostLikedDelta>(`/api/v2/posts/${postId}/like`, {
    method: 'POST',
    token,
  });
}

export async function createComment(
  postId: string,
  body: string,
  token: string | null
): Promise<PostCommentedDelta> {
  return apiFetch<PostCommentedDelta>(`/api/v2/posts/${postId}/comments`, {
    method: 'POST',
    token,
    body: JSON.stringify({ body }),
  });
}

export async function deletePost(
  postId: string,
  token: string | null
): Promise<{ deleted: boolean; postId: string }> {
  return apiFetch(`/api/v2/posts/${postId}`, {
    method: 'DELETE',
    token,
  });
}

export async function createStory(
  payload: CreateStoryInput,
  token: string | null
): Promise<StoryDTO> {
  return apiFetch<StoryDTO>('/api/v2/stories', {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  });
}

export interface CloudinarySignContractResponse {
  signature: string;
  timestamp: number;
  folder: string;
  apiKey: string;
  cloudName: string;
  ttl: number;
  expiresAt: string;
}

export async function signCloudinaryUpload(
  token: string | null
): Promise<CloudinarySignContractResponse> {
  return apiFetch<CloudinarySignContractResponse>('/sign-cloudinary', {
    method: 'POST',
    token,
    body: JSON.stringify({}),
  });
}
