import { type FormEvent, useId, useState } from 'react';
import {
  evidenceSubmissionSchema,
  type VerifiedItem,
} from './schemas/submission.schema';

export default function App() {
  const titleId = useId();
  const sourceUrlId = useId();

  const [title, setTitle] = useState<string>('');
  const [sourceUrl, setSourceUrl] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [items, setItems] = useState<VerifiedItem[]>([
    {
      id: 'seed-1',
      title: 'Match Replay Verification Log',
      sourceUrl: 'https://example.com/replay-01',
      verified: false,
    },
  ]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const parsed = evidenceSubmissionSchema.safeParse({ title, sourceUrl });
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? 'Invalid submission');
      return;
    }

    const nextItem: VerifiedItem = {
      id: `item-${Date.now()}`,
      ...parsed.data,
      verified: false,
    };

    setItems((prev) => [nextItem, ...prev]);
    setTitle('');
    setSourceUrl('');
  };

  const toggleVerify = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, verified: !item.verified } : item
      )
    );
  };

  return (
    <main style={{ maxWidth: 680, margin: '2rem auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>High-Verification Evidence Feed</h1>

      <form onSubmit={handleSubmit} aria-label="Submit evidence form" noValidate>
        <div style={{ marginBottom: '0.75rem' }}>
          <label htmlFor={titleId} style={{ display: 'block', fontWeight: 600 }}>
            Evidence Title
          </label>
          <input
            id={titleId}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Describe the incident evidence"
            required
          />
        </div>

        <div style={{ marginBottom: '0.75rem' }}>
          <label htmlFor={sourceUrlId} style={{ display: 'block', fontWeight: 600 }}>
            HTTPS Source URL
          </label>
          <input
            id={sourceUrlId}
            type="url"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="https://example.com/proof"
            required
          />
        </div>

        {errorMessage && (
          <p role="alert" style={{ color: '#b91c1c' }}>
            {errorMessage}
          </p>
        )}

        <button type="submit">Submit Evidence</button>
      </form>

      <section aria-label="Evidence items" style={{ marginTop: '1.5rem' }}>
        {items.map((item) => (
          <article
            key={item.id}
            style={{
              border: '1px solid #d1d5db',
              borderRadius: 8,
              padding: '1rem',
              marginBottom: '0.75rem',
            }}
          >
            <h2>{item.title}</h2>
            <p>{item.sourceUrl}</p>
            <button
              type="button"
              aria-pressed={item.verified}
              aria-label={`Verify ${item.title}`}
              onClick={() => toggleVerify(item.id)}
            >
              {item.verified ? 'Verified' : 'Verify'}
            </button>
          </article>
        ))}
      </section>
    </main>
  );
}
