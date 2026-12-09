import { useEffect, useRef, useState } from 'react';
import { RecoilTelemetryHUD } from './RecoilTelemetryHUD.jsx';

export function ReelCard({ reel, onEndorse, endorsingId }) {
  const slideRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const slideEl = slideRef.current;
    const videoEl = videoRef.current;
    if (!slideEl || !videoEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoEl.muted = true;
          const playPromise = videoEl.play();
          if (playPromise !== undefined) {
            playPromise
              .then(() => setIsPlaying(true))
              .catch(() => setIsPlaying(false)); // Guarded video.play().catch()
          }
        } else {
          videoEl.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.75 }
    );

    observer.observe(slideEl);
    return () => {
      observer.disconnect();
      videoEl.pause();
    };
  }, []);

  const handleTogglePlay = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (videoEl.paused) {
      videoEl.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      videoEl.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.muted = !videoEl.muted;
    setIsMuted(videoEl.muted);
  };

  return (
    <article ref={slideRef} className="reel-slide" aria-label={reel.title}>
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        muted={isMuted}
        loop
        playsInline
        preload="auto"
      />

      <RecoilTelemetryHUD reel={reel} />

      <div className="reel-actions" role="group" aria-label="Reel controls">
        <button
          type="button"
          className="action-btn"
          aria-pressed={reel.endorsedByMe}
          disabled={endorsingId === reel._id}
          onClick={() => onEndorse(reel._id)}
          aria-label={`Endorse clip (${reel.endorseCount} signatures)`}
        >
          <span>{reel.endorsedByMe ? 'SIGNED' : 'SIGN'}</span>
          <span>{reel.endorseCount.toLocaleString()}</span>
        </button>

        <button
          type="button"
          className="action-btn"
          aria-pressed={isPlaying}
          onClick={handleTogglePlay}
        >
          <span>{isPlaying ? 'PAUSE' : 'PLAY'}</span>
          <span>60fps</span>
        </button>

        <button
          type="button"
          className="action-btn"
          aria-pressed={!isMuted}
          onClick={handleToggleMute}
        >
          <span>{isMuted ? 'MUTED' : 'SOUND'}</span>
        </button>
      </div>
    </article>
  );
}
