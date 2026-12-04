import { memo } from 'react';
import { useAppDispatch } from '../context/AppProvider.jsx';

export const ThemeToggle = memo(function ThemeToggle() {
  const dispatch = useAppDispatch();
  console.log('[Render] ThemeToggle (Dispatch-only)');

  return (
    <button
      type="button"
      className="lab5-toggle-btn"
      onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
    >
      Toggle Theme
    </button>
  );
});
