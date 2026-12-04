import { useState } from 'react';

export function useSwipeState() {
  // LIFO Undo Stack Implementation
  const [history, setHistory] = useState([]);
  const undoLastSwipe = () => {
    setHistory(prev => prev.slice(0, -1));
  };

  // Asymmetric Score Derived State
  const score = history.reduce((acc, action) => {
    if (action.type === 'LIKE') {
      return acc + 10;
    } else {
      return acc - 5;
    }
  }, 0);

  // Derived state re-calculates cleanly on render
  return { history, setHistory, undoLastSwipe, score };
}
