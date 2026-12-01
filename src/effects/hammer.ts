/**
 * Hammer interactions (always loaded, deliberately tiny):
 *
 *  - every click swings the hammer cursor for a moment;
 *  - 3 quick clicks on the empty desktop crack the monitor glass;
 *  - 3+ quick clicks on an app (a window or a desktop icon) knock pixels
 *    loose, and they tumble to the bottom of the monitor. Keep tapping and
 *    more break off.
 *
 * The effects themselves live in ./breakage and are only downloaded the first
 * time something actually breaks.
 */

/** Max gap between clicks, and max pointer drift, for them to count as one burst. */
const BURST_GAP_MS = 500;
const BURST_DRIFT_PX = 60;
const SWING_MS = 110;

/** Never treat clicks here as hammer blows: they are controls people click fast on purpose. */
const IGNORE =
  'input, textarea, select, [contenteditable], iframe, .bird, .game__panel, .win__bar, .win__resize, .win-ctl, .mascot, .bot-slot, .start, .taskbar__start, .skip-link';
/** Pixel-break targets: anything inside an app window, or a desktop app icon. */
const APP = '.win, .desk-icon';
/** On the bare desktop, ordinary controls aren't glass. */
const CONTROL = 'a, button, [role="menuitem"], [role="option"]';

type Breakage = typeof import('./breakage');
let mod: Promise<Breakage> | null = null;
const load = () => (mod ??= import('./breakage'));

export function installHammer() {
  let count = 0;
  let lastT = 0;
  let lastX = 0;
  let lastY = 0;
  let swingTimer: number | undefined;
  const root = document.documentElement;

  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || !e.isPrimary) return;

      // swing pose (only matters when the hammer cursor is active)
      if (root.classList.contains('has-pixel-cursor')) {
        root.classList.add('is-hammering');
        window.clearTimeout(swingTimer);
        swingTimer = window.setTimeout(() => root.classList.remove('is-hammering'), SWING_MS);
      }

      const target = e.target as Element | null;
      if (!target || target.closest(IGNORE)) {
        count = 0;
        return;
      }
      const onApp = !!target.closest(APP);
      if (!onApp && target.closest(CONTROL)) {
        count = 0;
        return;
      }

      const now = performance.now();
      const near = Math.hypot(e.clientX - lastX, e.clientY - lastY) < BURST_DRIFT_PX;
      count = now - lastT < BURST_GAP_MS && near ? count + 1 : 1;
      lastT = now;
      lastX = e.clientX;
      lastY = e.clientY;
      if (count < 3) return;

      const x = e.clientX;
      const y = e.clientY;
      if (onApp) {
        const strength = count - 2; // keeps growing while the tapping continues
        void load().then((m) => m.breakPixels(x, y, strength));
      } else {
        count = 0; // one crack per triple click
        void load().then((m) => m.crackScreen(x, y));
      }
    },
    { capture: true, passive: true },
  );
}
