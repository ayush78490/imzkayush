import { useEffect, useState, useSyncExternalStore } from 'react';

/* ---------- clock (one shared interval for every clock on screen) ---------- */
const clockListeners = new Set<() => void>();
let now = new Date();
let timer: number | undefined;

function subscribeClock(cb: () => void) {
  clockListeners.add(cb);
  if (timer === undefined) {
    const tick = () => {
      now = new Date();
      clockListeners.forEach((l) => l());
    };
    // minute-resolution display, so a 15s tick is plenty and nearly free
    timer = window.setInterval(tick, 15_000);
  }
  return () => {
    clockListeners.delete(cb);
    if (clockListeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}

export function useClock(): Date {
  return useSyncExternalStore(subscribeClock, () => now);
}

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function formatTime(d: Date) {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
export function formatDate(d: Date) {
  return `${DAYS[d.getDay()]} ${MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}`;
}

/* ---------- media queries ---------- */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', cb);
      return () => mql.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
  );
}

export function useReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

/* ---------- typewriter ---------- */
export function useTypewriter(text: string, speed = 28, startDelay = 0): string {
  const reduced = useReducedMotion();
  const [count, setCount] = useState(reduced ? text.length : 0);

  useEffect(() => {
    if (reduced) {
      setCount(text.length);
      return;
    }
    setCount(0);
    let i = 0;
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        i++;
        setCount(i);
        if (i >= text.length) window.clearInterval(interval);
      }, speed);
    }, startDelay);
    return () => {
      window.clearTimeout(start);
      if (interval) window.clearInterval(interval);
    };
  }, [text, speed, startDelay, reduced]);

  return text.slice(0, count);
}
