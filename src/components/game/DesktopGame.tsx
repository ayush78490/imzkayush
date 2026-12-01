import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../state/hooks';
import { useOS } from '../../state/os';
import { BlockGame, type Action } from './engine';
import './game.css';

/** How long without any input before the screensaver (self-playing demo) starts. */
export const IDLE_MS = 30_000;

const KEYS: Record<string, Action> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'rotate',
  x: 'rotate',
  X: 'rotate',
  ArrowDown: 'down',
  ' ': 'drop',
};

/**
 * BLOCKFALL.EXE on the desktop.
 *
 *  - No application open: the game sits on the desktop, playable with the keyboard.
 *  - An application open: the game is hidden and frozen (no timers at all).
 *  - Nobody touches anything for IDLE_MS: it takes over as a screensaver and
 *    plays itself; any input wakes the desktop back up.
 *  - Tab in the background: frozen.
 */
export default function DesktopGame() {
  const { state } = useOS();
  const reduced = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLPreElement>(null);
  const gameRef = useRef<BlockGame | null>(null);
  const [saver, setSaver] = useState(false);
  const saverRef = useRef(false);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);

  const on = state.power === 'on';
  const deskVisible = on && state.main !== 'open';

  // One engine for the lifetime of the desktop; it writes straight into the <pre>.
  if (!gameRef.current) {
    gameRef.current = new BlockGame((frame) => {
      if (screenRef.current) screenRef.current.textContent = frame;
    });
  }
  useEffect(() => () => gameRef.current?.destroy(), []);

  // Freeze while the tab is in the background.
  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // While the screensaver covers the desktop, everything underneath stops animating (see game.css).
  useEffect(() => {
    document.documentElement.classList.toggle('os-screensaver', saver);
    return () => document.documentElement.classList.remove('os-screensaver');
  }, [saver]);

  // The only thing that lets the engine tick.
  useEffect(() => {
    gameRef.current!.setGate(tabVisible && (saver || deskVisible));
  }, [tabVisible, saver, deskVisible]);

  // Idle detection: one timer that is re-armed lazily, so being active costs a timestamp write.
  useEffect(() => {
    if (reduced || !on) return;
    const game = gameRef.current!;
    let last = performance.now();
    let timer: number | undefined;
    let wakeEvent: Event | null = null;

    const enter = () => {
      saverRef.current = true;
      setSaver(true);
      game.newGame('ai');
    };
    const exit = () => {
      saverRef.current = false;
      setSaver(false);
      game.standby();
      arm(IDLE_MS);
    };
    const arm = (delay: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(check, delay);
    };
    const check = () => {
      const now = performance.now();
      // Typing inside an embedded page (TERMINAL.EXE, BROWSER.EXE) doesn't reach this
      // document, so a focused iframe counts as activity; a hidden tab never idles in.
      if (document.hidden || document.activeElement?.tagName === 'IFRAME') {
        last = now;
        return arm(IDLE_MS);
      }
      const idleFor = now - last;
      if (idleFor >= IDLE_MS) enter();
      else arm(IDLE_MS - idleFor);
    };
    const onActivity = (e: Event) => {
      last = performance.now();
      if (saverRef.current) {
        wakeEvent = e; // the key that wakes the screen shouldn't also play a move
        exit();
      }
    };
    const swallowWakeKey = (e: KeyboardEvent) => {
      if (e === wakeEvent) e.stopImmediatePropagation();
    };

    const opts = { capture: true, passive: true } as const;
    const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
    events.forEach((ev) => window.addEventListener(ev, onActivity, opts));
    window.addEventListener('keydown', swallowWakeKey, true);
    arm(IDLE_MS);
    return () => {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, onActivity, opts));
      window.removeEventListener('keydown', swallowWakeKey, true);
      if (saverRef.current) {
        saverRef.current = false;
        setSaver(false);
        game.standby();
      }
    };
  }, [reduced, on]);

  // Keyboard play, only while the desktop is showing and focus isn't on a control.
  useEffect(() => {
    if (!deskVisible || saver) return;
    const game = gameRef.current!;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const t = e.target as HTMLElement;
      if (t !== document.body && t !== hostRef.current) return;
      if (e.key === 'Enter') {
        if (game.status === 'ready' || game.status === 'over') game.newGame('human');
        else if (game.status === 'paused') game.togglePause();
      } else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        game.togglePause();
      } else if (KEYS[e.key]) {
        game.input(KEYS[e.key]);
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deskVisible, saver]);

  const mode = saver ? 'is-saver' : deskVisible ? 'is-desk' : 'is-hidden';

  return (
    <div className={`game ${mode}`} aria-hidden={mode === 'is-hidden'}>
      <div
        ref={hostRef}
        className="game__panel"
        tabIndex={mode === 'is-desk' ? 0 : -1}
        role="group"
        aria-label="BLOCKFALL.EXE game. Press Enter to play; arrow keys move and rotate, space drops, P pauses."
        onClick={() => {
          const game = gameRef.current!;
          hostRef.current?.focus();
          if (!saver && (game.status === 'ready' || game.status === 'over')) game.newGame('human');
        }}
      >
        <pre ref={screenRef} className="game__screen" aria-hidden="true" />
      </div>
      {saver && <p className="game__hint">SCREENSAVER · MOVE THE MOUSE OR PRESS ANY KEY</p>}
    </div>
  );
}
