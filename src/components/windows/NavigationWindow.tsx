import { useRef } from 'react';
import { NAV_ITEMS, navAppFor } from '../../apps/registry';
import { useOS } from '../../state/os';
import { href, linkClick, useRoute } from '../../state/router';
import { PixelIcon } from '../pixel/PixelIcon';
import { Window } from '../window/Window';

/** Persistent launcher. Each entry "opens" its application inside the main window. */
export function NavigationWindow() {
  const route = useRoute();
  const { state, setMain, shade, toast } = useOS();
  const current = navAppFor(route);
  const listRef = useRef<HTMLUListElement>(null);

  // Arrow-key roving between entries (Tab still moves in and out normally).
  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(e.key)) return;
    const links = [...(listRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])];
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (i === -1) return;
    e.preventDefault();
    const next =
      e.key === 'Home' ? 0 : e.key === 'End' ? links.length - 1 : e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (i + 1) % links.length : (i - 1 + links.length) % links.length;
    links[next].focus();
  };

  return (
    <Window
      id="nav"
      as="nav"
      title="/NAVIGATION.EXE"
      className="nav-win"
      shaded={state.side.nav.shaded}
      onClose={() => toast('NAVIGATION.EXE is a protected system process and cannot be closed.', 'error')}
      onMaximize={() => toast('NAVIGATION.EXE is already running at optimal size.')}
      onMinimize={() => shade('nav')}
    >
      <ul className="nav" ref={listRef} onKeyDown={onKeyDown}>
        {NAV_ITEMS.map((item) => {
          const active = current === item.app;
          return (
            <li key={item.app}>
              <a
                href={href(item.path)}
                className={`nav__item${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={linkClick(item.path, () => state.main !== 'open' && setMain('open'))}
                title={`Open ${item.exe}`}
              >
                <PixelIcon name={item.icon} px={2} className="nav__icon" />
                <span className="nav__caret" aria-hidden="true">
                  {active ? '>' : ''}
                </span>
                <span className="nav__label">{item.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </Window>
  );
}
