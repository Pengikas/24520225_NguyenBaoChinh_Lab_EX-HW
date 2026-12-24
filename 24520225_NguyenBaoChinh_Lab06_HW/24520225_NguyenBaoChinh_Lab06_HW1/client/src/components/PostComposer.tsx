import { useState, type ChangeEvent, type FormEvent } from 'react';
import { UploadCloud } from 'lucide-react';
import {
  EVIDENCE_CATEGORIES,
  MediaSignRequestSchema,
  CreatePostSchema,
  type EvidenceCategory,
} from '@justice/shared';

export interface ComposerSubmitPayload {
  file: File;
  caption: string;
  category: EvidenceCategory;
  location: string;
  tags: string[];
  mediaAlt: string;
}

interface PostComposerProps {
  isAuthenticated: boolean;
  uploadProgress: number | null;
  onSubmitPost: (payload: ComposerSubmitPayload) => Promise<void>;
  onRequireSignIn: () => void;
}

export function PostComposer({
  isAuthenticated,
  uploadProgress,
  onSubmitPost,
  onRequireSignIn,
}: PostComposerProps) {
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<EvidenceCategory>('eyewitness');
  const [location, setLocation] = useState('');
  const [tagsRaw, setTagsRaw] = useState('JusticeForHimassTanVuu, Evidence');
  const [mediaAlt, setMediaAlt] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!selected) {
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    const mediaCheck = MediaSignRequestSchema.safeParse({
      filename: selected.name,
      contentType: selected.type,
      sizeBytes: selected.size,
      folder: 'posts',
    });

    if (!mediaCheck.success) {
      setFieldErrors(mediaCheck.error.issues.map((i) => i.message));
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    setFieldErrors([]);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors: string[] = [];

    if (!file) {
      errors.push('Please select an image or video evidence file.');
    }

    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const parsed = CreatePostSchema.safeParse({
      caption,
      category,
      location,
      tags,
      mediaUrl: 'https://placeholder.valid.url/check.jpg',
      mediaType: file?.type.startsWith('video/') ? 'video' : 'image',
      mediaAlt,
    });

    if (!parsed.success) {
      errors.push(...parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`));
    }

    if (errors.length > 0 || !file || !parsed.success) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors([]);
    setSubmitting(true);
    try {
      await onSubmitPost({
        file,
        caption: parsed.data.caption,
        category: parsed.data.category,
        location: parsed.data.location,
        tags: parsed.data.tags,
        mediaAlt: parsed.data.mediaAlt,
      });
      setCaption('');
      setLocation('');
      setMediaAlt('');
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setFile(null);
    } catch (err) {
      setFieldErrors([err instanceof Error ? err.message : 'Upload failed']);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card" aria-labelledby="composer-heading">
      <div className="stories-header">
        <h2 id="composer-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
          Submit Evidence Media (Signed Direct FormData Upload)
        </h2>
        {!isAuthenticated && (
          <button type="button" className="btn btn--primary" onClick={onRequireSignIn}>
            Sign In to Publish
          </button>
        )}
      </div>

      {fieldErrors.length > 0 && (
        <div className="alert alert--error" role="alert">
          <strong>Validation / Upload Error:</strong>
          <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.2rem' }}>
            {fieldErrors.map((err, idx) => (
              <li key={`err-${idx}-${err}`}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} noValidate>
        <div className="field">
          <label htmlFor="post-caption">Evidence Summary (min 5 chars)</label>
          <textarea
            id="post-caption"
            className="textarea"
            rows={3}
            placeholder="Describe what happened, date/time, and context for #JusticeForHimassTanVuu..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
          <div className="field">
            <label htmlFor="post-category">Category</label>
            <select
              id="post-category"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value as EvidenceCategory)}
            >
              {EVIDENCE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="post-location">Incident Location</label>
            <input
              id="post-location"
              type="text"
              className="input"
              placeholder="e.g., Thu Duc, HCMC"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
          <div className="field">
            <label htmlFor="post-alt">Accessible Media Alt-Text (WCAG 2.2 AA)</label>
            <input
              id="post-alt"
              type="text"
              className="input"
              placeholder="Describe the image/video for screen readers..."
              value={mediaAlt}
              onChange={(e) => setMediaAlt(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="post-tags">Tags (comma separated)</label>
            <input
              id="post-tags"
              type="text"
              className="input"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="post-file">Media File (JPEG, PNG, WebP, GIF, MP4, WebM — max 15MB)</label>
          <input
            id="post-file"
            type="file"
            className="input"
            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
            onChange={handleFileChange}
          />
        </div>

        {previewUrl && (
          <img
            src={previewUrl}
            alt={mediaAlt || 'Selected evidence preview'}
            className="post-media"
            style={{ maxHeight: 220 }}
          />
        )}

        {uploadProgress !== null && (
          <div aria-live="polite" style={{ marginBottom: '0.8rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <span>Direct Signed Upload Progress</span>
              <strong>{uploadProgress}%</strong>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Media upload progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={uploadProgress}
            >
              <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
            </div>
          </div>
        )}

        <button type="submit" className="btn btn--primary" disabled={submitting}>
          <UploadCloud size={18} aria-hidden="true" />
          {submitting ? `Uploading (${uploadProgress ?? 0}%)...` : 'Sign & Publish Evidence'}
        </button>
      </form>
    </section>
  );
}
