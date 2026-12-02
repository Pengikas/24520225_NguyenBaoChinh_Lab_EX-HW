import { useState } from 'react';

export default function SwipeListeners({ swipe, undoLastSwipe, onDragChange, children }) {
  // Keyboard Navigation Mapping
  const handleKeyDown = (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
    }
    if (e.key === 'ArrowLeft') swipe('left');
    if (e.key === 'ArrowRight') swipe('right');
    if (e.key === 'ArrowUp') swipe('up');
    if (e.key === 'ArrowDown' || e.key === 'Backspace') undoLastSwipe();
  };

  // Pointer Event Gesture Tracking
  const [startPos, setStartPos] = useState(null);
  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setStartPos({ x: e.clientX, y: e.clientY });
    onDragChange?.({ x: 0, y: 0, isDragging: true });
  };
  const handlePointerMove = (e) => {
    if (!startPos) return;
    onDragChange?.({
      x: e.clientX - startPos.x,
      y: e.clientY - startPos.y,
      isDragging: true,
    });
  };
  const resetDrag = () => {
    setStartPos(null);
    onDragChange?.({ x: 0, y: 0, isDragging: false });
  };
  const handlePointerUp = (e) => {
    if (!startPos) return;
    const dx = e.clientX - startPos.x;
    const dy = e.clientY - startPos.y;
    if (Math.abs(dx) >= Math.abs(dy)) {
      if (dx > 50) swipe('right');
      if (dx < -50) swipe('left');
    } else {
      if (dy < -50) swipe('up');
      if (dy > 50) undoLastSwipe();
    }
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resetDrag();
  };

  return (
    <div onKeyDown={handleKeyDown} tabIndex={0}>
      <div
        className="gesture-surface"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={startPos ? handlePointerUp : undefined}
        onPointerCancel={resetDrag}
      >
        {children}
      </div>
    </div>
  );
}
