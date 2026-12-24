import { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, ShieldAlert } from 'lucide-react';
import type { StoryDTO } from '@justice/shared';

interface StoriesCarouselProps {
  stories: StoryDTO[];
  onOpenAddStory: () => void;
}

export function StoriesCarousel({ stories, onOpenAddStory }: StoriesCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const activeStory = activeIndex !== null ? stories[activeIndex] ?? null : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : Math.min(prev + 1, stories.length - 1)
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev === null ? null : Math.max(prev - 1, 0)));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, stories.length]);

  const scrollTrack = (delta: number) => {
    trackRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <section className="card" aria-labelledby="stories-heading">
      <div className="stories-header">
        <div>
          <h2 id="stories-heading" style={{ margin: 0, fontSize: '1.1rem' }}>
            Incident Stories Carousel
          </h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Real-time field dispatches for #JusticeForHimassTanVuu
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button
            type="button"
            className="btn"
            aria-label="Scroll stories left"
            onClick={() => scrollTrack(-240)}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn"
            aria-label="Scroll stories right"
            onClick={() => scrollTrack(240)}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn--primary" onClick={onOpenAddStory}>
            <Plus size={16} aria-hidden="true" /> Add Story
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="stories-track"
        role="region"
        aria-label="Incident stories list"
      >
        {stories.map((story, idx) => (
          <button
            key={story._id}
            type="button"
            className="story-tile"
            aria-label={`Open story: ${story.title} at ${story.incidentLocation}`}
            onClick={() => setActiveIndex(idx)}
          >
            <img src={story.mediaUrl} alt={story.mediaAlt} loading="lazy" />
            <div className="story-tile__body">
              <span
                className={`pill ${story.severity === 'urgent' ? 'pill--urgent' : ''}`}
              >
                <ShieldAlert size={12} aria-hidden="true" /> {story.severity.toUpperCase()}
              </span>
              <p className="story-tile__title">{story.title}</p>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {story.incidentLocation}
              </span>
            </div>
          </button>
        ))}
      </div>

      {activeStory && activeIndex !== null && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-modal-title"
          onClick={() => setActiveIndex(null)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="stories-header">
              <div>
                <h3 id="story-modal-title" style={{ margin: 0 }}>
                  {activeStory.title}
                </h3>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {activeStory.authorName} • {activeStory.incidentLocation}
                </p>
              </div>
              <button
                type="button"
                className="btn"
                aria-label="Close story viewer"
                onClick={() => setActiveIndex(null)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <img
              src={activeStory.mediaUrl}
              alt={activeStory.mediaAlt}
              className="post-media"
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.75rem' }}>
              <button
                type="button"
                className="btn"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((i) => (i !== null ? Math.max(0, i - 1) : null))}
              >
                <ChevronLeft size={16} aria-hidden="true" /> Previous
              </button>
              <span className="pill">
                {activeIndex + 1} / {stories.length}
              </span>
              <button
                type="button"
                className="btn"
                disabled={activeIndex >= stories.length - 1}
                onClick={() =>
                  setActiveIndex((i) =>
                    i !== null ? Math.min(stories.length - 1, i + 1) : null
                  )
                }
              >
                Next <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
