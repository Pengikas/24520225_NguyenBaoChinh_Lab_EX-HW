import { useEffect, useRef, useState } from 'react';

export function ReelCard({ reel, onEndorse, onStressTest }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isStressTesting, setIsStressTesting] = useState(false);
  const [stressResult, setStressResult] = useState(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          console.log(`[Reels] PLAY ${reel._id}`);
          videoRef.current?.play().catch(() => {});
        } else {
          console.log(`[Reels] PAUSE ${reel._id}`);
          videoRef.current?.pause();
        }
      },
      { threshold: 0.75 }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [reel._id]);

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

  const handleEndorseClick = () => {
    onEndorse(reel._id);
  };

  const handleStressTestClick = async () => {
    if (isStressTesting || !onStressTest) return;
    setIsStressTesting(true);
    try {
      const result = await onStressTest(reel._id, reel.endorsements);
      setStressResult(result);
    } finally {
      setIsStressTesting(false);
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
          <div className="reel-badges">
            <span className="reel-player-badge">@{reel.player}</span>
            <span
              className={isPlaying ? 'reel-playback-badge is-playing' : 'reel-playback-badge is-paused'}
              aria-live="polite"
              data-playback-state={isPlaying ? 'PLAYING' : 'PAUSED'}
            >
              {isPlaying ? '● PLAYING' : '❚❚ PAUSED'}
            </span>
          </div>
          <h2 className="reel-title">{reel.title}</h2>
          <p className="reel-description">{reel.description}</p>
          {stressResult && (
            <p
              className={stressResult.ok ? 'reel-stress-result is-ok' : 'reel-stress-result is-err'}
              role="status"
              aria-live="polite"
            >
              {stressResult.ok
                ? `Stress ×10: Before: ${stressResult.before} → After: ${stressResult.after} (Atomic OK)`
                : `Stress ×10: Before: ${stressResult.before} → After: ${stressResult.after} (${stressResult.received}/10 responses)`}
            </p>
          )}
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
            onClick={handleEndorseClick}
          >
            <span aria-hidden="true">▲</span>
            <span>{reel.endorsements}</span>
          </button>
          <button
            type="button"
            className="reel-action-btn reel-stress-btn"
            aria-label="Stress test 10 simultaneous endorsements"
            disabled={isStressTesting}
            onClick={handleStressTestClick}
          >
            <span aria-hidden="true">⚡</span>
            <span>{isStressTesting ? '...' : '×10'}</span>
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
