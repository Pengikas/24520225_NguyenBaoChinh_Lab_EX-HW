import { useEffect, useRef, useState } from 'react';

export function ReelCard({ reel, onEndorse }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEndorsing, setIsEndorsing] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoRef.current?.play().catch(() => {});
        } else {
          videoRef.current?.pause();
        }
      },
      { threshold: 0.75 }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const handleToggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleEndorseClick = async () => {
    if (isEndorsing) return;
    setIsEndorsing(true);
    try {
      await onEndorse(reel._id);
    } finally {
      setIsEndorsing(false);
    }
  };

  return (
    <article
      ref={containerRef}
      className="reel-card"
      aria-label={`Evidence reel: ${reel.title}`}
    >
      <video
        ref={videoRef}
        className="reel-video"
        src={reel.videoUrl}
        muted={isMuted}
        loop
        playsInline
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onClick={handleTogglePlay}
      />
      <div className="reel-overlay">
        <div className="reel-meta">
          <span className="reel-player-badge">@{reel.player}</span>
          <h2 className="reel-title">{reel.title}</h2>
          <p className="reel-description">{reel.description}</p>
          {/* Zero-Dep Native CSS @keyframes Marquee (thay thế react-ticker) */}
          <div className="reel-marquee" aria-label={`Audio track: ${reel.audioTrack}`}>
            <div className="reel-marquee-track">
              <span>♫ {reel.audioTrack}</span>
              <span aria-hidden="true">♫ {reel.audioTrack}</span>
            </div>
          </div>
        </div>
        {/* Semantic Accessible Action Buttons (thay thế MUI v4) */}
        <div className="reel-actions" role="group" aria-label="Reel Controls">
          <button
            type="button"
            className="reel-action-btn reel-endorse-btn"
            aria-label={`Endorse ${reel.title}. Current endorsements: ${reel.endorsements}`}
            disabled={isEndorsing}
            onClick={handleEndorseClick}
          >
            <span aria-hidden="true">▲</span>
            <span>{reel.endorsements}</span>
          </button>
          <button
            type="button"
            className="reel-action-btn"
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            aria-pressed={isPlaying}
            onClick={handleTogglePlay}
          >
            {isPlaying ? '❚❚' : '▶'}
          </button>
          <button
            type="button"
            className="reel-action-btn"
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            aria-pressed={!isMuted}
            onClick={handleToggleMute}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>
    </article>
  );
}
