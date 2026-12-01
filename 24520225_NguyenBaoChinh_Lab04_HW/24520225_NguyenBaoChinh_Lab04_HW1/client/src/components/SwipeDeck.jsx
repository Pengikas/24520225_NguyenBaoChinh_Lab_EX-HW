import { useState } from 'react';
import { useSwipeDeck } from '../hooks/useSwipeDeck';

export default function SwipeDeck() {
  const { profiles, loading, error, persistSwipe } = useSwipeDeck();
  const [history, setHistory] = useState([]); // LIFO Undo Stack
  const [startPos, setStartPos] = useState(null);

  // Synchronous derived state during render (DO NOT use useEffect)
  const swipedIds = new Set(history.map((item) => item.profile._id));
  const remainingCards = profiles.filter((p) => !swipedIds.has(p._id));
  const currentCard = remainingCards[0] ?? null;

  // Asymmetric Score Derived State: LIKE +10, SUPER +20, PASS -5
  const score = history.reduce((acc, item) => {
    if (item.action === 'LIKE') return acc + 10;
    if (item.action === 'SUPER') return acc + 20;
    return acc - 5;
  }, 0);

  const swipe = (direction) => {
    if (!currentCard) return;
    const action =
      direction === 'right' ? 'LIKE' : direction === 'up' ? 'SUPER' : 'PASS';
    setHistory((prev) => [...prev, { profile: currentCard, action }]);
    persistSwipe(currentCard._id, action).catch((err) =>
      console.error('Persist swipe failed:', err)
    );
  };

  const undoLastSwipe = () => {
    setHistory((prev) => prev.slice(0, -1));
  };

  // 1. Keyboard Listener
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') swipe('left');
    else if (e.key === 'ArrowRight') swipe('right');
    else if (e.key === 'ArrowUp') swipe('up');
    else if (e.key === 'Backspace') undoLastSwipe();
  };

  // 2. Pointer Gesture Listener
  const handlePointerDown = (e) => {
    setStartPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = (e) => {
    if (!startPos) return;
    const dx = e.clientX - startPos.x;
    const dy = startPos.y - e.clientY;
    setStartPos(null);
    if (dy > 70 && Math.abs(dx) < 50) swipe('up');
    else if (dx > 50) swipe('right');
    else if (dx < -50) swipe('left');
  };

  if (loading) return <p role="status" aria-busy="true">Loading profiles...</p>;
  if (error) return <p role="alert">Failed to load profiles: {error}</p>;

  return (
    <section
      className="deck-container"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Dating Without Commitment Swipe Deck"
    >
      <header className="deck-header">
        <h1>Dating Without Commitment</h1>
        <dl className="metrics">
          <div>
            <dt>Score</dt>
            <dd>{score}</dd>
          </div>
          <div>
            <dt>Swiped</dt>
            <dd>{history.length}</dd>
          </div>
          <div>
            <dt>Remaining</dt>
            <dd>{remainingCards.length}</dd>
          </div>
        </dl>
      </header>
      {currentCard ? (
        <article
          className="swipe-card"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          <img
            src={currentCard.imageUrl}
            alt={`${currentCard.name}, ${currentCard.age} years old`}
            draggable={false}
          />
          <div className="card-info">
            <h2>{currentCard.name}, {currentCard.age}</h2>
            <p className="vibe">{currentCard.vibe}</p>
            <p>{currentCard.bio}</p>
          </div>
        </article>
      ) : (
        <div className="empty-state">
          <p>No more cards! Press Backspace or click Undo to go back.</p>
        </div>
      )}
      {/* Control buttons with full aria-labels (WCAG compliant) */}
      <div className="controls">
        <button type="button" onClick={() => swipe('left')} aria-label="Pass (ArrowLeft)">
          ✕ Pass (-5)
        </button>
        <button
          type="button"
          onClick={undoLastSwipe}
          disabled={history.length === 0}
          aria-label="Undo last swipe (Backspace)"
        >
          ↺ Undo
        </button>
        <button type="button" onClick={() => swipe('up')} aria-label="Super Like (ArrowUp)">
          ★ Super (+20)
        </button>
        <button type="button" onClick={() => swipe('right')} aria-label="Like (ArrowRight)">
          ♥ Like (+10)
        </button>
      </div>
    </section>
  );
}
