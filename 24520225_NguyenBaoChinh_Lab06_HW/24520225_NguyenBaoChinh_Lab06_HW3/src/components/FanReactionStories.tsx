import { useState, type FormEvent } from 'react';
import { ThumbsUp, MessageCircle } from 'lucide-react';
import {
  FanReactionInputSchema,
  type FanReactionInput,
  type FanReactionStory,
} from '../domain/streakEngine';

interface FanReactionStoriesProps {
  stories: readonly FanReactionStory[];
  onAddStory: (input: FanReactionInput) => void;
  onToggleApplause: (storyId: string) => void;
  applaudedIds: ReadonlySet<string>;
}

export function FanReactionStories({
  stories,
  onAddStory,
  onToggleApplause,
  applaudedIds,
}: FanReactionStoriesProps) {
  const [fanName, setFanName] = useState('');
  const [mood, setMood] = useState<FanReactionInput['mood']>('heartbroken');
  const [headline, setHeadline] = useState('');
  const [commentary, setCommentary] = useState('');
  const [matchTag, setMatchTag] = useState('MD19 Reaction');
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = FanReactionInputSchema.safeParse({
      fanName,
      mood,
      headline,
      commentary,
      matchTag,
    });
    if (!parsed.success) {
      setErrors(parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`));
      return;
    }
    setErrors([]);
    onAddStory(parsed.data);
    setFanName('');
    setHeadline('');
    setCommentary('');
  };

  return (
    <section className="card" aria-labelledby="stories-heading">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
        <h2 id="stories-heading" style={{ margin: 0, fontSize: '1.15rem' }}>
          <MessageCircle size={18} aria-hidden="true" style={{ verticalAlign: '-3px', marginRight: '0.4rem' }} />
          Post-Match Fan Reaction Stories ({stories.length})
        </h2>
      </div>

      <div className="stories-grid" style={{ marginBottom: '1.25rem' }}>
        {stories.map((story) => {
          const pressed = applaudedIds.has(story.id);
          return (
            <article key={story.id} className="story-card" aria-labelledby={`story-title-${story.id}`}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem', marginBottom: '0.4rem' }}>
                  <span className="pill">{story.mood.toUpperCase()}</span>
                  <span className="pill">{story.matchTag}</span>
                </div>
                <h3 id={`story-title-${story.id}`} style={{ margin: '0.35rem 0', fontSize: '1rem' }}>
                  {story.headline}
                </h3>
                <p style={{ margin: '0.35rem 0 0.75rem', fontSize: '0.88rem', color: 'var(--muted)' }}>
                  {story.commentary}
                </p>
              </div>

              <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{story.fanName}</span>
                <button
                  type="button"
                  className={`btn ${pressed ? 'btn--pressed' : ''}`}
                  aria-pressed={pressed}
                  aria-label={`Applaud fan story by ${story.fanName}`}
                  onClick={() => onToggleApplause(story.id)}
                >
                  <ThumbsUp size={15} aria-hidden="true" /> {story.applauseCount}
                </button>
              </footer>
            </article>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} noValidate aria-labelledby="post-reaction-heading">
        <h3 id="post-reaction-heading" style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>
          Share Post-Match Fan Reaction
        </h3>
        {errors.length > 0 && (
          <div className="alert-error" role="alert">
            <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
              {errors.map((err, i) => (
                <li key={`fan-err-${i}`}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid-3">
          <div className="field">
            <label htmlFor="fan-name">Fan Name</label>
            <input id="fan-name" className="input" value={fanName} onChange={(e) => setFanName(e.target.value)} placeholder="e.g., Quang Huy" />
          </div>
          <div className="field">
            <label htmlFor="fan-mood">Post-Match Mood</label>
            <select id="fan-mood" className="select" value={mood} onChange={(e) => setMood(e.target.value as FanReactionInput['mood'])}>
              <option value="furious">FURIOUS</option>
              <option value="heartbroken">HEARTBROKEN</option>
              <option value="gallows-humor">GALLOWS HUMOR</option>
              <option value="hopeful">HOPEFUL</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="fan-tag">Match Tag</label>
            <input id="fan-tag" className="input" value={matchTag} onChange={(e) => setMatchTag(e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="fan-headline">Reaction Headline</label>
          <input id="fan-headline" className="input" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Summarize the post-match takeaway..." />
        </div>

        <div className="field">
          <label htmlFor="fan-commentary">Commentary (min 10 chars)</label>
          <textarea id="fan-commentary" className="textarea" rows={2} value={commentary} onChange={(e) => setCommentary(e.target.value)} placeholder="Share your tactical reaction or relegation outlook..." />
        </div>

        <button type="submit" className="btn btn--primary">
          Publish Fan Reaction Story
        </button>
      </form>
    </section>
  );
}
