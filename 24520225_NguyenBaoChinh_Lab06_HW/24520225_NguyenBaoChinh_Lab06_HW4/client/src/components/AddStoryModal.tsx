import { useState, type ChangeEvent, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { CreateStorySchema, MediaSignRequestSchema } from '@justice/shared';

interface AddStoryModalProps {
  onClose: () => void;
  onSubmitStory: (payload: {
    file: File;
    title: string;
    incidentLocation: string;
    mediaAlt: string;
    severity: 'update' | 'urgent' | 'verified';
  }) => Promise<void>;
}

export function AddStoryModal({ onClose, onSubmitStory }: AddStoryModalProps) {
  const [title, setTitle] = useState('');
  const [incidentLocation, setIncidentLocation] = useState('');
  const [mediaAlt, setMediaAlt] = useState('');
  const [severity, setSeverity] = useState<'update' | 'urgent' | 'verified'>('update');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (!selected) return;
    const check = MediaSignRequestSchema.safeParse({
      filename: selected.name,
      contentType: selected.type,
      sizeBytes: selected.size,
      folder: 'stories',
    });
    if (!check.success) {
      setError(check.error.issues[0]?.message ?? 'Invalid file');
      setFile(null);
      return;
    }
    setError(null);
    setFile(selected);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a story image.');
      return;
    }
    const parsed = CreateStorySchema.safeParse({
      title,
      incidentLocation,
      mediaUrl: 'https://placeholder.valid.url/story.jpg',
      mediaAlt,
      severity,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Validation failed');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await onSubmitStory({
        file,
        title: parsed.data.title,
        incidentLocation: parsed.data.incidentLocation,
        mediaAlt: parsed.data.mediaAlt,
        severity: parsed.data.severity,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload story');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-story-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="stories-header">
          <h2 id="add-story-title" style={{ margin: 0, fontSize: '1.1rem' }}>
            Publish Incident Story
          </h2>
          <button type="button" className="btn" aria-label="Close add story dialog" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate>
          <div className="field">
            <label htmlFor="story-title">Story Headline</label>
            <input
              id="story-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="story-loc">Incident Location</label>
            <input
              id="story-loc"
              className="input"
              value={incidentLocation}
              onChange={(e) => setIncidentLocation(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="story-sev">Severity</label>
            <select
              id="story-sev"
              className="select"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as 'update' | 'urgent' | 'verified')}
            >
              <option value="update">UPDATE</option>
              <option value="urgent">URGENT</option>
              <option value="verified">VERIFIED</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="story-alt">Accessible Alt-Text</label>
            <input
              id="story-alt"
              className="input"
              value={mediaAlt}
              onChange={(e) => setMediaAlt(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="story-file">Image File</label>
            <input
              id="story-file"
              type="file"
              className="input"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFile}
            />
          </div>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? 'Uploading...' : 'Sign & Publish Story'}
          </button>
        </form>
      </div>
    </div>
  );
}
