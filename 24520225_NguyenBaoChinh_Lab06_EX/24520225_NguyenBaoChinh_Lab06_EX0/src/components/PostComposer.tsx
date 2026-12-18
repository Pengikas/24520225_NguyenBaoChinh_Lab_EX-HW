import { type ChangeEvent, type FormEvent, useId, useState } from 'react';
import { postSchema, type Post } from '../types/post';

interface PostComposerProps {
  username: string;
  onPostCreated: (newPost: Post) => void;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

export function PostComposer({ username, onPostCreated }: PostComposerProps) {
  const captionId = useId();
  const fileId = useId();

  const [caption, setCaption] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] ?? null;
    setImageFile(selectedFile);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!caption.trim() && !imageFile) {
      setError('Please enter a caption or select an image.');
      return;
    }

    try {
      setSubmitting(true);

      let uploadedImageUrl: string | undefined;

      // 1. Upload image using Native Browser FormData (do NOT manually set Content-Type!)
      if (imageFile) {
        const imgFormData = new FormData();
        imgFormData.append('file', imageFile, imageFile.name);

        const uploadResponse = await fetch(`${API_BASE_URL}/upload/image`, {
          method: 'POST',
          body: imgFormData,
        });

        if (!uploadResponse.ok) {
          throw new Error(`Image upload failed (HTTP ${uploadResponse.status})`);
        }

        const uploadResult = (await uploadResponse.json()) as {
          filename?: string;
          imageUrl?: string;
        };
        uploadedImageUrl =
          uploadResult.imageUrl ??
          (uploadResult.filename
            ? `${API_BASE_URL}/retrieve/images/single?name=${encodeURIComponent(uploadResult.filename)}`
            : undefined);
      }

      // 2. Build postData payload (FIXED typo ReferenceError: postDat)
      const postData = {
        user: username,
        caption: caption.trim(),
        imageUrl: uploadedImageUrl,
        timestamp: new Date().toISOString(),
      };

      const createResponse = await fetch(`${API_BASE_URL}/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      });

      if (!createResponse.ok) {
        throw new Error(`Failed to create post (HTTP ${createResponse.status})`);
      }

      const rawCreated: unknown = await createResponse.json();
      const parsedPost = postSchema.safeParse(rawCreated);
      if (parsedPost.success) {
        onPostCreated(parsedPost.data);
      }

      setCaption('');
      setImageFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while creating the post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-label="Create a new post" className="post-composer">
      <form onSubmit={handleSubmit} className="post-composer__form">
        <div className="form-field">
          <label htmlFor={captionId}>Caption</label>
          <input
            id={captionId}
            type="text"
            placeholder={`What's on your mind, ${username}?`}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor={fileId}>Attach image</label>
          <input
            id={fileId}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>

        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Posting...' : 'Post'}
        </button>
      </form>
    </section>
  );
}
