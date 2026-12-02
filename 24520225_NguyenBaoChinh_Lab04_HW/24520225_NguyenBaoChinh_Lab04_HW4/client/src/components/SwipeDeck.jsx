import { useState, useEffect } from 'react';
import SwipeListeners from './SwipeListeners';
import { useSwipeState } from './SwipeState';

export default function SwipeDeck() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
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

  const swipedIds = new Set(history.map((a) => a.profileId));
  const remainingCards = profiles.filter((p) => !swipedIds.has(p._id));
  const currentCard = remainingCards[0] ?? null;

  const swipe = (direction) => {
    if (!currentCard) return;
    const type = direction === 'right' || direction === 'up' ? 'LIKE' : 'PASS';
    const action = { profileId: currentCard._id, type, direction };
    setHistory((prev) => [...prev, action]);

    fetch('http://localhost:4000/api/swipe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(action),
    }).catch((err) => console.error(err));
  };

  if (loading) return <p role="status" aria-busy="true">Loading profiles...</p>;

  return (
    <section className="deck-container">
      <h1>Hẹn Hò Nhưng Không Yêu</h1>
      <dl className="metrics">
        <div><dt>Score</dt><dd>{score}</dd></div>
        <div><dt>Swiped</dt><dd>{history.length}</dd></div>
        <div><dt>Remaining</dt><dd>{remainingCards.length}</dd></div>
      </dl>

      <SwipeListeners swipe={swipe} undoLastSwipe={undoLastSwipe}>
        {currentCard ? (
          <article className="swipe-card">
            <img src={currentCard.imageUrl} alt={currentCard.name} draggable={false} />
            <div className="card-info">
              <h2>{currentCard.name}, {currentCard.age}</h2>
              <p>{currentCard.vibe} — {currentCard.bio}</p>
            </div>
          </article>
        ) : (
          <p>Hết thẻ rồi! Nhấn Backspace hoặc Undo để quay lại.</p>
        )}
      </SwipeListeners>

      <div className="controls">
        <button type="button" onClick={() => swipe('left')} aria-label="Pass (ArrowLeft)">✕ Pass (-5)</button>
        <button type="button" onClick={undoLastSwipe} disabled={history.length === 0} aria-label="Undo (Backspace)">↺ Undo</button>
        <button type="button" onClick={() => swipe('up')} aria-label="Up (ArrowUp)">★ Up (+10)</button>
        <button type="button" onClick={() => swipe('right')} aria-label="Like (ArrowRight)">♥ Like (+10)</button>
      </div>
    </section>
  );
}
