import { useState, useEffect } from 'react';

export function useAppealSlaTimer(deadlineTimestamp) {
  const [remainingMs, setRemainingMs] = useState(() =>
    Math.max(0, deadlineTimestamp - Date.now())
  );

  useEffect(() => {
    const resyncTimerWithServer = async () => {
      try {
        const res = await fetch('http://localhost:4000/api/server-time');
        const { now } = await res.json();
        setRemainingMs(Math.max(0, deadlineTimestamp - now));
      } catch {
        setRemainingMs(Math.max(0, deadlineTimestamp - Date.now()));
      }
    };

    const intervalId = setInterval(() => {
      setRemainingMs(Math.max(0, deadlineTimestamp - Date.now()));
    }, 1000);

    // High-precision countdown hook with zero tab-drift using Page Visibility API
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') resyncTimerWithServer();
    }); // Recalculates remaining time against absolute system clock timestamps

    return () => clearInterval(intervalId);
  }, [deadlineTimestamp]);

  const totalSec = Math.floor(remainingMs / 1000);
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');

  return { remainingMs, formatted: `${h}:${m}:${s}`, isExpired: remainingMs <= 0 };
}
