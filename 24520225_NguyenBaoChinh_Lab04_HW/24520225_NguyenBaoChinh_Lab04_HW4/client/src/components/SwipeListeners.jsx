import { useState } from 'react';

export default function SwipeListeners({ swipe, undoLastSwipe, children }) {
  // Keyboard Navigation Mapping
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') swipe('left');
    if (e.key === 'ArrowRight') swipe('right');
    if (e.key === 'ArrowUp') swipe('up');
    if (e.key === 'Backspace') undoLastSwipe();
  };

  // Pointer Event Gesture Tracking
  const [startPos, setStartPos] = useState(null);
  const handlePointerDown = (e) => {
    setStartPos({ x: e.clientX, y: e.clientY });
  };
  const handlePointerUp = (e) => {
    const dx = e.clientX - startPos.x;
    if (dx > 50) swipe('right');
    if (dx < -50) swipe('left');
  };

  return (
    <div onKeyDown={handleKeyDown} tabIndex={0}>
      <div
        className="gesture-surface"
        onPointerDown={handlePointerDown}
        onPointerUp={startPos ? handlePointerUp : undefined}
      >
        {children}
      </div>
    </div>
  );
}
