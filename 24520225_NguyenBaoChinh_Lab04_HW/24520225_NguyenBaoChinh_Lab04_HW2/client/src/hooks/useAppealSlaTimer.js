import { useState, useEffect, useCallback } from 'react';

export function useAppealSlaTimer(deadlineIso) {
  const computeRemainingMs = useCallback(() => {
    if (!deadlineIso) return null;
    const targetMs = new Date(deadlineIso).getTime();
    return Math.max(0, targetMs - Date.now());
  }, [deadlineIso]);

  const [remainingMs, setRemainingMs] = useState(null);

  useEffect(() => {
    const syncTimer = () => setRemainingMs(computeRemainingMs());
    syncTimer();

    const intervalId = setInterval(syncTimer, 1000);

    // Zero-drift resync when the user returns to the browser tab (Page Visibility API)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncTimer();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [computeRemainingMs]);

  const effectiveMs = remainingMs ?? 0;
  const totalSec = Math.floor(effectiveMs / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  return {
    remainingMs: effectiveMs,
    isExpired: remainingMs !== null && remainingMs <= 0,
    formatted:
      remainingMs === null
        ? '--:--:--'
        : `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
  };
}
