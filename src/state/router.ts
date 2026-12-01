/**
 * Tiny History-API router. Each "application" is a route; the OS shell reads
 * the route and decides what runs inside the main window. No page reloads.
 */
import { useSyncExternalStore } from 'react';

export type AppId =
  | 'home'
  | 'about'
  | 'education'
  | 'experience'
  | 'projects'
  | 'project'
  | 'browser'
  | 'source'
  | 'contact'
  | 'terminal'
  | 'notfound';

export type Route =
  | { app: 'home' | 'about' | 'education' | 'experience' | 'projects' | 'contact' | 'terminal' }
  | { app: 'project'; slug: string }
  | { app: 'browser'; slug: string }
  | { app: 'source'; slug: string }
  | { app: 'notfound'; path: string };

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

function stripBase(pathname: string): string {
  const p = BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname;
  return p.replace(/\/+$/, '') || '/';
}

export function parseRoute(pathname: string): Route {
  const path = stripBase(pathname).toLowerCase();
  const seg = path.split('/').filter(Boolean);
  if (seg.length === 0) return { app: 'home' };
  const [a, slug, sub] = seg;
  if (seg.length === 1 && (a === 'about' || a === 'education' || a === 'experience' || a === 'projects' || a === 'contact' || a === 'terminal')) {
    return { app: a };
  }
  if (a === 'projects' && slug && !sub) return { app: 'project', slug };
  if (a === 'projects' && slug && sub === 'demo' && seg.length === 3) return { app: 'browser', slug };
  if (a === 'projects' && slug && sub === 'source' && seg.length === 3) return { app: 'source', slug };
  return { app: 'notfound', path };
}

export function routeToPath(route: Route): string {
  switch (route.app) {
    case 'home':
      return '/';
    case 'project':
      return `/projects/${route.slug}`;
    case 'browser':
      return `/projects/${route.slug}/demo`;
    case 'source':
      return `/projects/${route.slug}/source`;
    case 'notfound':
      return route.path;
    default:
      return `/${route.app}`;
  }
}

/** Parent in the app hierarchy — used when BACK is pressed on a deep link. */
export function parentPath(route: Route): string {
  switch (route.app) {
    case 'browser':
    case 'source':
      return `/projects/${route.slug}`;
    case 'project':
      return '/projects';
    default:
      return '/';
  }
}

interface HistoryState {
  os: true;
  depth: number;
}

const listeners = new Set<() => void>();
let current = window.location.pathname;

function emit() {
  current = window.location.pathname;
  listeners.forEach((l) => l());
}

window.addEventListener('popstate', emit);

// Stamp the first entry so we know how deep into the app the visitor is.
if (!(window.history.state as HistoryState | null)?.os) {
  window.history.replaceState({ os: true, depth: 0 } satisfies HistoryState, '');
}

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  const url = BASE + (to.startsWith('/') ? to : `/${to}`);
  if (url === window.location.pathname && !opts.replace) return;
  const depth = (window.history.state as HistoryState | null)?.depth ?? 0;
  if (opts.replace) {
    window.history.replaceState({ os: true, depth } satisfies HistoryState, '', url);
  } else {
    window.history.pushState({ os: true, depth: depth + 1 } satisfies HistoryState, '', url);
  }
  emit();
}

/**
 * In-app BACK button. Walks real browser history when there is somewhere to go
 * back to inside the OS, so the browser's own back/forward stay in sync.
 * On a cold deep link it climbs to the parent app instead.
 */
export function goBack(fallback: string) {
  const depth = (window.history.state as HistoryState | null)?.depth ?? 0;
  if (depth > 0) window.history.back();
  else navigate(fallback, { replace: true });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function usePathname(): string {
  return useSyncExternalStore(subscribe, () => current);
}

export function useRoute(): Route {
  const path = usePathname();
  // parseRoute is cheap; memoising by string keeps object identity stable.
  return parseCached(path);
}

let lastPath = '';
let lastRoute: Route = { app: 'home' };
function parseCached(path: string): Route {
  if (path !== lastPath) {
    lastPath = path;
    lastRoute = parseRoute(path);
  }
  return lastRoute;
}

/** Click handler for <a href> that routes client-side but keeps ctrl/cmd-click etc. working. */
export function linkClick(to: string, onNavigate?: () => void) {
  return (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate?.();
    navigate(to);
  };
}

export function href(to: string) {
  return BASE + to;
}
