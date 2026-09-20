import { useEffect, useRef, useState } from 'react';
import { OS_NAME, OS_VERSION } from '../../data/portfolio';
import { useOS } from '../../state/os';
import { playSound } from '../../state/sound';
import { Cursor, LoadingBar } from '../ui/Terminal';

const BOOT_LINES = [
  `${OS_NAME}_BIOS (C) ${new Date().getFullYear()}   REV ${OS_VERSION.replace('v', '')}`,
  'CPU: CREATIVE-CORE @ 4.20 GHZ ........ OK',
  'MEMORY TEST: 640K .................... OK',
  'LOADING CHAI.SYS ..................... OK',
  'MOUNTING /PROJECTS ................... OK',
  `STARTING ${OS_NAME} ${OS_VERSION}`,
];

/** Short BIOS boot. Shown once per session, skipped with reduced motion, skippable with any key. */
export function BootScreen() {
  const { setPower } = useOS();
  const [shown, setShown] = useState(0);
  const [progress, setProgress] = useState(0);
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    try {
      sessionStorage.setItem('ayush_os_booted', '1');
    } catch {
      /* ignore */
    }
    playSound('boot');
    setPower('on');
  };

  useEffect(() => {
    const timers: number[] = [];
    BOOT_LINES.forEach((_, i) => timers.push(window.setTimeout(() => setShown(i + 1), 120 + i * 170)));
    const barStart = 120 + BOOT_LINES.length * 170;
    for (let i = 1; i <= 10; i++) timers.push(window.setTimeout(() => setProgress(i / 10), barStart + i * 45));
    timers.push(window.setTimeout(finish, barStart + 600));
    const skip = () => finish();
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, []);

  return (
    <div className="power power--boot" role="status" aria-live="polite" aria-label={`Booting ${OS_NAME}`}>
      <div className="power__inner">
        {BOOT_LINES.slice(0, shown).map((l) => (
          <p key={l}>{l}</p>
        ))}
        {shown === BOOT_LINES.length && <LoadingBar value={progress} label="Boot progress" segments={24} />}
        <p className="power__hint">
          PRESS ANY KEY TO SKIP <Cursor />
        </p>
      </div>
    </div>
  );
}

export function ShutdownScreen() {
  const { setPower } = useOS();
  const [phase, setPhase] = useState<'saving' | 'collapse' | 'off'>('saving');
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    playSound('close');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t1 = window.setTimeout(() => setPhase(reduced ? 'off' : 'collapse'), 900);
    const t2 = window.setTimeout(() => setPhase('off'), reduced ? 900 : 1500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    if (phase === 'off') btn.current?.focus();
  }, [phase]);

  return (
    <div className={`power power--off is-${phase}`} role="dialog" aria-modal="true" aria-label="System shut down">
      {phase === 'saving' && (
        <div className="power__inner power__inner--center">
          <p>SAVING YOUR SETTINGS...</p>
          <LoadingBar label="Shutting down" />
        </div>
      )}
      {phase === 'collapse' && <div className="power__collapse" aria-hidden="true" />}
      {phase === 'off' && (
        <div className="power__inner power__inner--center">
          <p className="power__safe">IT&apos;S NOW SAFE TO TURN OFF YOUR COMPUTER.</p>
          <p className="power__sub">(or, you know, turn it back on)</p>
          <button ref={btn} type="button" className="rbtn rbtn--primary rbtn--md" onClick={() => setPower('boot')}>
            <span className="rbtn__face">
              <span>⏻ POWER ON</span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

export function Toasts() {
  const { state, dismiss } = useOS();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {state.toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.kind}`}>
          <span className="toast__title">{t.kind === 'error' ? '! SYSTEM' : '» SYSTEM'}</span>
          <span className="toast__text">{t.text}</span>
          <button type="button" className="toast__x" aria-label="Dismiss message" onClick={() => dismiss(t.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
