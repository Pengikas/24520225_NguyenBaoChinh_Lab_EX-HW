import { useState } from 'react';
import { useSwipeDeck } from '../hooks/useSwipeDeck';

const SWIPE_THRESHOLD = 65;

function getGestureIntent(dx, dy, hasCard, canUndo) {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < 15 && absY < 15) {
    return { direction: null, badge: null, progress: 0 };
  }

  if (!hasCard) {
    if (dy > 15 && absY > absX) {
      return {
        direction: 'down',
        badge: canUndo ? '↺ UNDO' : '↺ EMPTY',
        progress: Math.min(1, dy / SWIPE_THRESHOLD),
      };
    }
    return { direction: null, badge: null, progress: 0 };
  }

  if (absY > absX) {
    if (dy < 0) {
      return {
        direction: 'up',
        badge: '★ SUPER',
        progress: Math.min(1, absY / SWIPE_THRESHOLD),
      };
    }
    return {
      direction: 'down',
      badge: canUndo ? '↺ UNDO' : '↺ NO UNDO',
      progress: Math.min(1, dy / SWIPE_THRESHOLD),
    };
  }

  if (dx > 0) {
    return {
      direction: 'right',
      badge: '♥ LIKE',
      progress: Math.min(1, absX / SWIPE_THRESHOLD),
    };
  }
  return {
    direction: 'left',
    badge: '✕ PASS',
    progress: Math.min(1, absX / SWIPE_THRESHOLD),
  };
}

export default function SwipeDeck() {
  const { profiles, loading, error, persistSwipe } = useSwipeDeck();
  const [history, setHistory] = useState([]); // LIFO Undo Stack
  const [startPos, setStartPos] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [exitingCard, setExitingCard] = useState(null);
  const [undoAnimId, setUndoAnimId] = useState(null);
  const [animSeq, setAnimSeq] = useState(0);

  // Synchronous derived state during render (DO NOT use useEffect)
  const swipedIds = new Set(history.map((item) => item.profile._id));
  const remainingCards = profiles.filter((p) => !swipedIds.has(p._id));
  const currentCard = remainingCards[0] ?? null;
  const nextCard = remainingCards[1] ?? null;
  const isDragging = startPos !== null;
  const canUndo = history.length > 0;

  // Asymmetric Score Derived State: LIKE +10, SUPER +20, PASS -5
  const score = history.reduce((acc, item) => {
    if (item.action === 'LIKE') return acc + 10;
    if (item.action === 'SUPER') return acc + 20;
    return acc - 5;
  }, 0);

  const swipe = (direction, fromOffset = { x: 0, y: 0 }) => {
    if (!currentCard) return;
    const action =
      direction === 'right' ? 'LIKE' : direction === 'up' ? 'SUPER' : 'PASS';
    const nextSeq = animSeq + 1;
    setAnimSeq(nextSeq);
    setUndoAnimId(null);
    setExitingCard({
      key: `${currentCard._id}-${nextSeq}`,
      profile: currentCard,
      direction,
      action,
      fromX: fromOffset.x,
      fromY: fromOffset.y,
      fromRot: fromOffset.x * 0.06,
    });
    setHistory((prev) => [...prev, { profile: currentCard, action }]);
    persistSwipe(currentCard._id, action).catch((err) =>
      console.error('Persist swipe failed:', err)
    );
  };

  const undoLastSwipe = () => {
    if (history.length === 0) return;
    const lastItem = history[history.length - 1];
    const nextSeq = animSeq + 1;
    setAnimSeq(nextSeq);
    setExitingCard(null);
    setUndoAnimId(`${lastItem.profile._id}-${nextSeq}`);
    setHistory((prev) => prev.slice(0, -1));
  };

  // 1. Keyboard Listener
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') swipe('left');
    else if (e.key === 'ArrowRight') swipe('right');
    else if (e.key === 'ArrowUp') swipe('up');
    else if (e.key === 'ArrowDown' || e.key === 'Backspace') undoLastSwipe();
  };

  // 2. Pointer Gesture Listener (Drag Left: Pass, Right: Like, Up: Super, Down: Undo)
  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setStartPos({ x: e.clientX, y: e.clientY });
    setDragOffset({ x: 0, y: 0 });
  };

  const handlePointerMove = (e) => {
    if (!startPos) return;
    setDragOffset({
      x: e.clientX - startPos.x,
      y: e.clientY - startPos.y,
    });
  };

  const resetPointer = () => {
    setStartPos(null);
    setDragOffset({ x: 0, y: 0 });
  };

  const handlePointerUp = (e) => {
    if (!startPos) return;
    const dx = e.clientX - startPos.x;
    const dy = e.clientY - startPos.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    resetPointer();

    if (!currentCard) {
      if (dy >= SWIPE_THRESHOLD && absY > absX) {
        undoLastSwipe();
      }
      return;
    }

    if (absY > absX) {
      if (dy <= -SWIPE_THRESHOLD) {
        swipe('up', { x: dx, y: dy });
      } else if (dy >= SWIPE_THRESHOLD) {
        undoLastSwipe();
      }
    } else if (dx >= SWIPE_THRESHOLD) {
      swipe('right', { x: dx, y: dy });
    } else if (dx <= -SWIPE_THRESHOLD) {
      swipe('left', { x: dx, y: dy });
    }
  };

  if (loading) return <p role="status" aria-busy="true">Loading profiles...</p>;
  if (error) return <p role="alert">Failed to load profiles: {error}</p>;

  const intent = getGestureIntent(
    dragOffset.x,
    dragOffset.y,
    Boolean(currentCard),
    canUndo
  );

  const getActiveCardStyle = () => {
    if (!isDragging) return undefined;
    if (intent.direction === 'down') {
      const factor = canUndo ? 0.65 : 0.25;
      return {
        transform: `translate3d(${dragOffset.x * 0.3}px, ${dragOffset.y * factor}px, 0)`,
        transition: 'none',
      };
    }
    const rotate = dragOffset.x * 0.06;
    return {
      transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${rotate}deg)`,
      transition: 'none',
    };
  };

  const isUndoEntering =
    currentCard && undoAnimId && undoAnimId.startsWith(currentCard._id);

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

      <div
        className="card-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={resetPointer}
      >
        {nextCard && (
          <article
            key={`next-${nextCard._id}`}
            className="swipe-card swipe-card-next"
            aria-hidden="true"
            style={{
              transform: `scale(${0.95 + intent.progress * 0.05}) translateY(${(1 - intent.progress) * 10}px)`,
            }}
          >
            <img
              src={nextCard.imageUrl}
              alt=""
              draggable={false}
            />
            <div className="card-info">
              <h2>{nextCard.name}, {nextCard.age}</h2>
              <p className="vibe">{nextCard.vibe}</p>
              <p>{nextCard.bio}</p>
            </div>
          </article>
        )}

        {currentCard ? (
          <article
            key={currentCard._id}
            className={[
              'swipe-card',
              isDragging ? 'is-dragging' : '',
              intent.direction ? `intent-${intent.direction}` : '',
              isUndoEntering ? 'swipe-card-undo-enter' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={getActiveCardStyle()}
            onAnimationEnd={() => {
              if (isUndoEntering) setUndoAnimId(null);
            }}
          >
            {intent.badge && (
              <span
                className={`swipe-stamp stamp-${intent.direction}`}
                style={{ opacity: Math.max(0.25, intent.progress) }}
              >
                {intent.badge}
              </span>
            )}
            {isUndoEntering && !isDragging && (
              <span className="swipe-stamp stamp-down stamp-undo-flash">
                ↺ UNDO
              </span>
            )}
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
          <div
            className="empty-state"
            style={
              isDragging && intent.direction === 'down'
                ? {
                    transform: `translate3d(0, ${Math.min(dragOffset.y * 0.45, 55)}px, 0)`,
                    transition: 'none',
                  }
                : undefined
            }
          >
            {intent.badge && (
              <span
                className="swipe-stamp stamp-down"
                style={{ opacity: Math.max(0.3, intent.progress) }}
              >
                {intent.badge}
              </span>
            )}
            <p>No more cards! Swipe down, press Backspace, or click Undo to go back.</p>
          </div>
        )}

        {exitingCard && (
          <article
            key={exitingCard.key}
            className={`swipe-card swipe-card-exit exit-${exitingCard.direction}`}
            aria-hidden="true"
            style={{
              '--from-x': `${exitingCard.fromX}px`,
              '--from-y': `${exitingCard.fromY}px`,
              '--from-rot': `${exitingCard.fromRot}deg`,
            }}
            onAnimationEnd={() => setExitingCard(null)}
          >
            <span className={`swipe-stamp stamp-${exitingCard.direction}`} style={{ opacity: 1 }}>
              {exitingCard.action === 'LIKE'
                ? '♥ LIKE'
                : exitingCard.action === 'SUPER'
                  ? '★ SUPER'
                  : '✕ PASS'}
            </span>
            <img
              src={exitingCard.profile.imageUrl}
              alt=""
              draggable={false}
            />
            <div className="card-info">
              <h2>{exitingCard.profile.name}, {exitingCard.profile.age}</h2>
              <p className="vibe">{exitingCard.profile.vibe}</p>
              <p>{exitingCard.profile.bio}</p>
            </div>
          </article>
        )}
      </div>

      <p className="gesture-hint" aria-hidden="true">
        ← Left: Pass · Right: Like → · ↑ Up: Super · ↓ Down: Undo
      </p>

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
