import { type ChangeEvent, type FormEvent, useId, useState } from 'react';
import { auth } from '../config/firebase';
import { postSchema, type Post } from '../types/post';

interface DirectMediaUploadProps {
  onPostCreated: (post: Post) => void;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function DirectMediaUpload({ onPostCreated }: DirectMediaUploadProps) {
  const captionId = useId();
  const fileId = useId();

  const [caption, setCaption] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (file) {
      if (!ALLOWED_MIMES.has(file.type)) {
        setError('Only JPEG, PNG, or WebP formats are supported.');
        setSelectedFile(null);
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        setError('Maximum image size is 5MB.');
        setSelectedFile(null);
        return;
      }
    }
    setError(null);
    setSelectedFile(file);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!caption.trim()) {
      setError('Please enter a caption.');
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      setError('You must sign in with Firebase before uploading.');
      return;
    }

    try {
      setSubmitting(true);
      const idToken = await currentUser.getIdToken();
      let mediaUrl: string | undefined;

      if (selectedFile) {
        // STEP 1: Pre-Signed Request (request short-lived signed URL from Express 5)
        setStatus('1/3: Requesting presigned upload URL...');
        const signRes = await fetch(`${API_BASE_URL}/api/v2/media/sign`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            contentType: selectedFile.type,
            byteSize: selectedFile.size,
          }),
        });

        if (!signRes.ok) {
          throw new Error(`Sign request failed (HTTP ${signRes.status})`);
        }

        const signed = (await signRes.json()) as {
          uploadUrl: string;
          mediaUrl: string;
        };

        // STEP 2: Direct Binary Transport (PUT binary directly to R2/S3)
        setStatus('2/3: Uploading binary directly to object storage...');
        const putRes = await fetch(signed.uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': selectedFile.type,
          },
          body: selectedFile,
        });

        if (!putRes.ok) {
          throw new Error(`Direct binary PUT failed (HTTP ${putRes.status})`);
        }

        mediaUrl = signed.mediaUrl;
      }

      // STEP 3: Lightweight Metadata Persistence (send lightweight JSON only to MongoDB)
      setStatus('3/3: Persisting post metadata...');
      const createRes = await fetch(`${API_BASE_URL}/api/v2/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          caption: caption.trim(),
          mediaUrl,
        }),
      });

      if (!createRes.ok) {
        throw new Error(`Metadata persistence failed (HTTP ${createRes.status})`);
      }

      const rawPost: unknown = await createRes.json();
      const parsed = postSchema.safeParse(rawPost);
      if (parsed.success) {
        onPostCreated(parsed.data);
      }

      setCaption('');
      setSelectedFile(null);
      setStatus('Uploaded successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setStatus('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-label="Direct media upload" className="card">
      <h2>Presigned Direct Media Upload</h2>
      <form onSubmit={handleSubmit} className="upload-form">
        <div className="field">
          <label htmlFor={captionId}>Caption</label>
          <input
            id={captionId}
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption..."
            required
          />
        </div>

        <div className="field">
          <label htmlFor={fileId}>Image (JPEG/PNG/WebP, max 5MB)</label>
          <input
            id={fileId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
          />
        </div>

        {status && <p className="status">{status}</p>}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Uploading...' : 'Publish Post'}
        </button>
      </form>
    </section>
  );
}
