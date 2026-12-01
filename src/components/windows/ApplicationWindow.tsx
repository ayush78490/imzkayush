import { createContext, lazy, Suspense, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { dosPath, exeFor } from '../../apps/registry';
import { Home } from '../../apps/Home';
import { OS_NAME } from '../../data/portfolio';
import { useMediaQuery, useReducedMotion } from '../../state/hooks';
import { useOS } from '../../state/os';
import { navigate, routeToPath, useRoute, type Route } from '../../state/router';
import { LoadingBar } from '../ui/Terminal';
import { useFloatingWindow } from '../window/useFloatingWindow';
import { Window } from '../window/Window';

// Every app except WELCOME is split into its own chunk and loaded on first open.
const About = lazy(() => import('../../apps/About'));
const Education = lazy(() => import('../../apps/Education'));
const Experience = lazy(() => import('../../apps/Experience'));
const ProjectExplorer = lazy(() => import('../../apps/ProjectExplorer'));
const ProjectViewer = lazy(() => import('../../apps/ProjectViewer'));
const BrowserWindow = lazy(() => import('../../apps/BrowserWindow'));
const SourceViewer = lazy(() => import('../../apps/SourceViewer'));
const Contact = lazy(() => import('../../apps/Contact'));
const TerminalApp = lazy(() => import('../../apps/TerminalApp'));
const NotFound = lazy(() => import('../../apps/NotFound'));

/* Apps can override the window title (e.g. BROWSER.EXE -> BROWSER_ERROR.EXE). */
const TitleContext = createContext<(title: string | null) => void>(() => {});
export function useWindowTitle(title: string | null) {
  const set = useContext(TitleContext);
  useLayoutEffect(() => {
    set(title);
    return () => set(null);
  }, [title, set]);
}

function renderApp(route: Route) {
  switch (route.app) {
    case 'home':
      return <Home />;
    case 'about':
      return <About />;
    case 'education':
      return <Education />;
    case 'experience':
      return <Experience />;
    case 'projects':
      return <ProjectExplorer />;
    case 'project':
      return <ProjectViewer slug={route.slug} />;
    case 'browser':
      return <BrowserWindow slug={route.slug} />;
    case 'source':
      return <SourceViewer slug={route.slug} />;
    case 'contact':
      return <Contact />;
    case 'terminal':
      return <TerminalApp />;
    case 'notfound':
      return <NotFound path={route.path} />;
  }
}

function AppLoading() {
  return (
    <div className="app-loading">
      <p>LOADING PROGRAM...</p>
      <LoadingBar label="Loading application" />
    </div>
  );
}

export function ApplicationWindow() {
  const route = useRoute();
  const path = routeToPath(route);
  const { state, setMain, toggleMaximize } = useOS();
  const reduced = useReducedMotion();
  const [titleOverride, setTitleOverride] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<null | 'closed' | 'minimized'>(null);
  const [switching, setSwitching] = useState(false);
  const [announce, setAnnounce] = useState('');
  const firstPath = useRef(path);
  const winRef = useRef<HTMLElement>(null);
  // On phones the window is part of the page flow, so it stays docked.
  const wide = useMediaQuery('(min-width: 901px)');
  const frame = useFloatingWindow(winRef, wide);

  const exe = titleOverride ?? exeFor(route);

  // A route change (nav click, search, back button) always brings the window back.
  useEffect(() => {
    if (path === firstPath.current) return;
    firstPath.current = path;
    if (state.main !== 'open') setMain('open');
    setAnnounce(`Opened ${exeFor(route)}`);
    if (reduced) return;
    setSwitching(true);
    const t = window.setTimeout(() => setSwitching(false), 420);
    return () => clearTimeout(t);
  }, [path]);

  useEffect(() => {
    document.title = `/${exe} · ${OS_NAME}`;
  }, [exe]);

  // Esc restores a maximized window.
  useEffect(() => {
    if (!state.maximized) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (e.target instanceof Element && e.target.closest('input, textarea, [role="menu"]')) return;
      toggleMaximize(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.maximized, toggleMaximize]);

  const leave = (to: 'closed' | 'minimized') => {
    if (reduced) return setMain(to);
    setLeaving(to);
    window.setTimeout(() => {
      setMain(to);
      setLeaving(null);
    }, 170);
  };

  const onClose = () => {
    // Closing an app returns to WELCOME; closing WELCOME closes the window.
    if (route.app !== 'home') navigate('/');
    else leave('closed');
  };

  const visible = state.main === 'open';

  return (
    <div className={`main-slot${state.maximized ? ' is-max' : ''}`}>
      {visible && (
        <Window
          ref={winRef}
          id="main"
          as="main"
          title={`/${exe}`}
          name={exe}
          className={['app-win', frame.floating && !state.maximized && 'is-floating', leaving && `is-leaving is-leaving--${leaving}`]
            .filter(Boolean)
            .join(' ')}
          style={state.maximized ? undefined : frame.style}
          onBarPointerDown={wide ? frame.onBarPointerDown : undefined}
          onResizePointerDown={wide ? frame.onResizePointerDown : undefined}
          maximized={state.maximized}
          scroll={false}
          onClose={onClose}
          onMinimize={() => leave('minimized')}
          onMaximize={() => toggleMaximize()}
          statusBar={
            <>
              <span className="status__path" title={dosPath(route)}>
                {dosPath(route)}
              </span>
              <span className="status__load" aria-hidden={!switching}>
                {switching && <LoadingBar label="Loading" segments={12} />}
              </span>
              <span className="status__mem">{switching ? 'LOADING…' : 'READY'}</span>
            </>
          }
        >
          <TitleContext.Provider value={setTitleOverride}>
            <div className="app-stage" key={path}>
              <Suspense fallback={<AppLoading />}>{renderApp(route)}</Suspense>
            </div>
          </TitleContext.Provider>
        </Window>
      )}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
