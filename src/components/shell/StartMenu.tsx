import { useEffect, useRef } from 'react';
import { NAV_ITEMS } from '../../apps/registry';
import { OS_NAME, OS_VERSION } from '../../data/portfolio';
import { useOS, type SideWindowId } from '../../state/os';
import { navigate } from '../../state/router';
import { PixelIcon } from '../pixel/PixelIcon';
import type { IconName } from '../pixel/icons';

const SIDE_NAMES: Record<SideWindowId, string> = {
  nav: 'NAVIGATION.EXE',
  system: 'SYSTEM.EXE',
  thanks: 'THANK_YOU.TXT',
  stack: 'STACK.TXT',
  currently: 'CURRENTLY.TXT',
};

interface Item {
  key: string;
  label: string;
  icon: IconName;
  run: () => void;
}

export function StartMenu() {
  const { state, setStart, setMain, openSide, setSound, setPower } = useOS();
  const ref = useRef<HTMLDivElement>(null);
  const open = state.startOpen;

  const close = (restoreFocus = false) => {
    setStart(false);
    if (restoreFocus) document.querySelector<HTMLElement>('.taskbar__start')?.focus();
  };

  const launch = (path: string) => {
    navigate(path);
    if (state.main !== 'open') setMain('open');
  };

  const apps: Item[] = [
    { key: 'home', label: 'WELCOME.EXE', icon: 'computer', run: () => launch('/') },
    ...NAV_ITEMS.map((n) => ({ key: n.app, label: n.exe, icon: n.icon, run: () => launch(n.path) })),
  ];
  const closed = (Object.keys(state.side) as SideWindowId[]).filter((id) => state.side[id].closed);
  const windows: Item[] = closed.map((id) => ({
    key: `reopen-${id}`,
    label: `REOPEN ${SIDE_NAMES[id]}`,
    icon: 'file',
    run: () => openSide(id),
  }));
  const system: Item[] = [
    { key: 'sound', label: `SOUND: ${state.sound ? 'ON' : 'OFF'}`, icon: state.sound ? 'speaker' : 'speakerOff', run: () => setSound(!state.sound) },
    { key: 'off', label: 'SHUT DOWN...', icon: 'power', run: () => setPower('off') },
  ];

  useEffect(() => {
    if (!open) return;
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!ref.current?.contains(t) && !t.closest('[data-start-toggle]')) setStart(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, setStart]);

  if (!open) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const items = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(i + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(i - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      close(true);
    }
  };

  const renderItems = (items: Item[]) =>
    items.map((it) => (
      <button
        key={it.key}
        type="button"
        role="menuitem"
        className="start__item"
        tabIndex={-1}
        onClick={() => {
          it.run();
          close();
        }}
      >
        <PixelIcon name={it.icon} px={2} />
        <span>{it.label}</span>
      </button>
    ));

  return (
    <div className="start" id="start-menu" ref={ref} role="menu" aria-label="Start menu" onKeyDown={onKeyDown}>
      <div className="start__banner" aria-hidden="true">
        <span>
          {OS_NAME} <b>{OS_VERSION}</b>
        </span>
      </div>
      <div className="start__items">
        <p className="start__group">PROGRAMS</p>
        {renderItems(apps)}
        {windows.length > 0 && (
          <>
            <p className="start__group">WINDOWS</p>
            {renderItems(windows)}
          </>
        )}
        <p className="start__group">SYSTEM</p>
        {renderItems(system)}
      </div>
    </div>
  );
}
