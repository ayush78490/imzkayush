import { lazy, Suspense, useEffect, useState } from 'react';
import { useMediaQuery, useReducedMotion } from '../state/hooks';
import { useOS } from '../state/os';
import { Clouds } from './art/Backdrop';
import { ChatBot } from './bot/ChatBot';
import { BootScreen, ShutdownScreen, Toasts } from './shell/PowerScreens';
import { StartMenu } from './shell/StartMenu';
import { Taskbar } from './shell/Taskbar';
import { TopBar } from './shell/TopBar';
import { ApplicationWindow } from './windows/ApplicationWindow';
import { DesktopIcons } from './windows/DesktopIcons';

// The desktop game is its own chunk, fetched only once the page is idle.
const DesktopGame = lazy(() => import('./game/DesktopGame'));

/** True once the browser has had a quiet moment after the first paint. */
function useAfterIdle(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Safari has no requestIdleCallback; a short delay does the same job there.
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(() => setReady(true), { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(t);
  }, []);
  return ready;
}

export function Desktop() {
  const { state } = useOS();
  // Phones get no game: their desktop scrolls as a page and has no idle "screen".
  const wide = useMediaQuery('(min-width: 901px)');
  const idleReady = useAfterIdle();
  const reduced = useReducedMotion();

  // Birds fly over the desktop once the page has settled (not on phones or with reduced motion).
  useEffect(() => {
    if (!wide || !idleReady || reduced || state.power !== 'on') return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    void import('../effects/birds').then((m) => {
      if (!cancelled) stop = m.startBirds();
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [wide, idleReady, reduced, state.power]);

  return (
    <div className={`os power-${state.power}`}>
      <a className="skip-link" href="#main-window">
        Skip to main window
      </a>
      <TopBar />

      <div className="desktop">
        <Clouds />
        {wide && idleReady && (
          <Suspense fallback={null}>
            <DesktopGame />
          </Suspense>
        )}
        <DesktopIcons />
        <div className="desktop__main" id="main-window" tabIndex={-1}>
          <ApplicationWindow />
        </div>

        <ChatBot />
      </div>

      <Taskbar />
      <StartMenu />
      <Toasts />
      {state.power === 'boot' && <BootScreen />}
      {state.power === 'off' && <ShutdownScreen />}
      <div className="crt" aria-hidden="true" />
    </div>
  );
}
