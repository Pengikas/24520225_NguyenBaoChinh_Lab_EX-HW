import { useState, useEffect, useRef } from 'react';
import SwipeListeners from './SwipeListeners';
import { useSwipeState } from './SwipeState';

export default function SwipeDeck() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drag, setDrag] = useState({ x: 0, y: 0, isDragging: false });
  const [exitDirection, setExitDirection] = useState(null);
  const [undoFlash, setUndoFlash] = useState(false);
  const exitTimerRef = useRef(null);
  const undoTimerRef = useRef(null);
  const { history, setHistory, undoLastSwipe, score } = useSwipeState();

  useEffect(() => {
    const controller = new AbortController();
    async function fetchProfiles() {
      try {
        const res = await fetch('http://localhost:4000/api/profiles', {
          signal: controller.signal,
        });
        const data = await res.json();
        if (!controller.signal.aborted) setProfiles(data);
      } catch (err) {
        if (!controller.signal.aborted) console.error(err);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    fetchProfiles();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  const swipedIds = new Set(history.map((a) => a.profileId));
  const remainingCards = profiles.filter((p) => !swipedIds.has(p._id));
  const currentCard = remainingCards[0] ?? null;
  const nextCard = remainingCards[1] ?? null;

  const swipe = (direction) => {
    if (!currentCard || exitDirection) return;
    const cardToSwipe = currentCard;
    const type = direction === 'right' || direction === 'up' ? 'LIKE' : 'PASS';
    const action = { profileId: cardToSwipe._id, type, direction };

    setDrag({ x: 0, y: 0, isDragging: false });
    setExitDirection(direction);

    exitTimerRef.current = setTimeout(() => {
      setHistory((prev) => [...prev, action]);
      setExitDirection(null);

      fetch('http://localhost:4000/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(action),
      }).catch((err) => console.error(err));
    }, 280);
  };

  const handleUndo = () => {
    if (history.length === 0 || exitDirection) return;
    setDrag({ x: 0, y: 0, isDragging: false });
    undoLastSwipe();
    setUndoFlash(true);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => setUndoFlash(false), 340);
  };

  if (loading) return <p role="status" aria-busy="true">Loading profiles...</p>;

  let activeBadge = null;
  let badgeOpacity = 0;

  if (exitDirection) {
    activeBadge = exitDirection;
    badgeOpacity = 1;
  } else if (undoFlash) {
    activeBadge = 'undo';
    badgeOpacity = 1;
  } else if (drag.isDragging) {
    const absX = Math.abs(drag.x);
    const absY = Math.abs(drag.y);
    if (absX >= absY && absX > 16) {
      activeBadge = drag.x > 0 ? 'right' : 'left';
    } else if (absY > absX && absY > 16) {
      activeBadge = drag.y < 0 ? 'up' : 'down';
    }
    badgeOpacity = Math.min(1, Math.max(absX, absY) / 90);
  }

  const badgeLabels = {
    right: { text: 'LIKE', className: 'badge-like' },
    left: { text: 'PASS', className: 'badge-pass' },
    up: { text: 'UP', className: 'badge-up' },
    down: { text: 'UNDO', className: 'badge-undo' },
    undo: { text: 'UNDO', className: 'badge-undo' },
  };
  const badgeInfo = activeBadge ? badgeLabels[activeBadge] : null;

  const cardClasses = [
    'swipe-card',
    'swipe-card-active',
    drag.isDragging ? 'swipe-dragging' : '',
    exitDirection ? `swipe-exit-${exitDirection}` : '',
    undoFlash ? 'swipe-undo-in' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const dragStyle =
    drag.isDragging && !exitDirection
      ? { transform: `translate3d(${drag.x}px, ${drag.y}px, 0) rotate(${drag.x * 0.05}deg)` }
      : undefined;

  return (
    <section className="deck-container">
      <h1>Swipe Match Deck</h1>
      <dl className="metrics">
        <div><dt>Score</dt><dd>{score}</dd></div>
        <div><dt>Swiped</dt><dd>{history.length}</dd></div>
        <div><dt>Remaining</dt><dd>{remainingCards.length}</dd></div>
      </dl>

      <div className="card-stage">
        {nextCard && (
          <article className="swipe-card swipe-card-next" aria-hidden="true">
            <img src={nextCard.imageUrl} alt="" draggable={false} />
            <div className="card-info">
              <h2>{nextCard.name}, {nextCard.age}</h2>
              <p>{nextCard.vibe} — {nextCard.bio}</p>
            </div>
          </article>
        )}

        <SwipeListeners swipe={swipe} undoLastSwipe={handleUndo} onDragChange={setDrag}>
          {currentCard ? (
            <article className={cardClasses} style={dragStyle}>
              {badgeInfo && (
                <span className={`swipe-badge ${badgeInfo.className}`} style={{ opacity: badgeOpacity }}>
                  {badgeInfo.text}
                </span>
              )}
              <img src={currentCard.imageUrl} alt={currentCard.name} draggable={false} />
              <div className="card-info">
                <h2>{currentCard.name}, {currentCard.age}</h2>
                <p>{currentCard.vibe} — {currentCard.bio}</p>
              </div>
            </article>
          ) : (
            <div className="empty-card">
              <p>No more cards! Swipe down, press Backspace, or click Undo to go back.</p>
            </div>
          )}
        </SwipeListeners>
      </div>

      <p className="gesture-hint">
        Drag or press keys: Right = Like · Left = Pass · Up = Up · Down / Backspace = Undo
      </p>

      <div className="controls">
        <button type="button" onClick={() => swipe('left')} disabled={!currentCard || Boolean(exitDirection)} aria-label="Pass (ArrowLeft)">✕ Pass (-5)</button>
        <button type="button" onClick={handleUndo} disabled={history.length === 0 || Boolean(exitDirection)} aria-label="Undo (ArrowDown or Backspace)">↺ Undo</button>
        <button type="button" onClick={() => swipe('up')} disabled={!currentCard || Boolean(exitDirection)} aria-label="Up (ArrowUp)">★ Up (+10)</button>
        <button type="button" onClick={() => swipe('right')} disabled={!currentCard || Boolean(exitDirection)} aria-label="Like (ArrowRight)">♥ Like (+10)</button>
      </div>
    </section>
  );
}
