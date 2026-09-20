/**
 * Central OS state: window states, focus, toasts, sound, start menu, power.
 * The active *application* is not stored here: it is derived from the URL
 * (see router.ts) so back/forward and deep links always agree with the UI.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { playSound, setSoundEnabled, type SoundName } from './sound';

export type SideWindowId = 'nav' | 'system' | 'thanks' | 'stack' | 'currently';
export type WindowId = 'main' | SideWindowId;

export type MainState = 'open' | 'minimized' | 'closed';
export type Power = 'boot' | 'on' | 'off';

export interface Toast {
  id: number;
  text: string;
  kind: 'info' | 'error';
}

interface OSState {
  main: MainState;
  maximized: boolean;
  side: Record<SideWindowId, { closed: boolean; shaded: boolean }>;
  active: WindowId;
  sound: boolean;
  startOpen: boolean;
  power: Power;
  toasts: Toast[];
}

type Action =
  | { type: 'main'; state: MainState }
  | { type: 'maximize'; value?: boolean }
  | { type: 'focus'; id: WindowId }
  | { type: 'shade'; id: SideWindowId }
  | { type: 'closeSide'; id: SideWindowId }
  | { type: 'openSide'; id: SideWindowId }
  | { type: 'sound'; value: boolean }
  | { type: 'start'; value: boolean }
  | { type: 'power'; value: Power }
  | { type: 'toast'; toast: Toast }
  | { type: 'dismiss'; id: number };

const SIDE_IDS: SideWindowId[] = ['nav', 'system', 'thanks', 'stack', 'currently'];

function reducer(s: OSState, a: Action): OSState {
  switch (a.type) {
    case 'main':
      return {
        ...s,
        main: a.state,
        maximized: a.state === 'open' ? s.maximized : false,
        active: a.state === 'open' ? 'main' : s.active,
      };
    case 'maximize':
      return { ...s, maximized: a.value ?? !s.maximized, main: 'open', active: 'main' };
    case 'focus':
      return s.active === a.id ? s : { ...s, active: a.id };
    case 'shade':
      return { ...s, side: { ...s.side, [a.id]: { ...s.side[a.id], shaded: !s.side[a.id].shaded } } };
    case 'closeSide':
      return { ...s, side: { ...s.side, [a.id]: { closed: true, shaded: false } } };
    case 'openSide':
      return { ...s, side: { ...s.side, [a.id]: { closed: false, shaded: false } }, active: a.id };
    case 'sound':
      return { ...s, sound: a.value };
    case 'start':
      return { ...s, startOpen: a.value };
    case 'power':
      return { ...s, power: a.value, startOpen: false };
    case 'toast':
      return { ...s, toasts: [...s.toasts.slice(-2), a.toast] };
    case 'dismiss':
      return { ...s, toasts: s.toasts.filter((t) => t.id !== a.id) };
  }
}

function shouldBoot(): boolean {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (sessionStorage.getItem('ayush_os_booted')) return false;
  } catch {
    /* storage blocked: just boot */
  }
  return true;
}

function initialState(): OSState {
  return {
    main: 'open',
    maximized: false,
    side: Object.fromEntries(SIDE_IDS.map((id) => [id, { closed: false, shaded: false }])) as OSState['side'],
    active: 'main',
    sound: false,
    startOpen: false,
    power: shouldBoot() ? 'boot' : 'on',
    toasts: [],
  };
}

interface OSApi {
  state: OSState;
  setMain: (s: MainState) => void;
  toggleMaximize: (value?: boolean) => void;
  focus: (id: WindowId) => void;
  shade: (id: SideWindowId) => void;
  closeSide: (id: SideWindowId) => void;
  openSide: (id: SideWindowId) => void;
  setSound: (on: boolean) => void;
  setStart: (open: boolean) => void;
  setPower: (p: Power) => void;
  toast: (text: string, kind?: Toast['kind']) => void;
  dismiss: (id: number) => void;
  sfx: (name: SoundName) => void;
}

const OSContext = createContext<OSApi | null>(null);

export function OSProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const toastId = useRef(0);

  const toast = useCallback((text: string, kind: Toast['kind'] = 'info') => {
    const id = ++toastId.current;
    dispatch({ type: 'toast', toast: { id, text, kind } });
    playSound(kind === 'error' ? 'error' : 'click');
    window.setTimeout(() => dispatch({ type: 'dismiss', id }), 3200);
  }, []);

  const setSound = useCallback((on: boolean) => {
    setSoundEnabled(on);
    dispatch({ type: 'sound', value: on });
    if (on) playSound('open');
  }, []);

  const api = useMemo<OSApi>(
    () => ({
      state,
      setMain: (s) => {
        playSound(s === 'open' ? 'open' : 'close');
        dispatch({ type: 'main', state: s });
      },
      toggleMaximize: (value) => {
        playSound('click');
        dispatch({ type: 'maximize', value });
      },
      focus: (id) => dispatch({ type: 'focus', id }),
      shade: (id) => {
        playSound('click');
        dispatch({ type: 'shade', id });
      },
      closeSide: (id) => {
        playSound('close');
        dispatch({ type: 'closeSide', id });
      },
      openSide: (id) => {
        playSound('open');
        dispatch({ type: 'openSide', id });
      },
      setSound,
      setStart: (open) => dispatch({ type: 'start', value: open }),
      setPower: (p) => dispatch({ type: 'power', value: p }),
      toast,
      dismiss: (id) => dispatch({ type: 'dismiss', id }),
      sfx: playSound,
    }),
    [state, setSound, toast],
  );

  // Global click tick for every button/link while sound is on.
  useEffect(() => {
    if (!state.sound) return;
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('button, a, [role="menuitem"]')) playSound('click');
    };
    document.addEventListener('pointerdown', onClick, true);
    return () => document.removeEventListener('pointerdown', onClick, true);
  }, [state.sound]);

  return <OSContext.Provider value={api}>{children}</OSContext.Provider>;
}

export function useOS(): OSApi {
  const ctx = useContext(OSContext);
  if (!ctx) throw new Error('useOS must be used inside <OSProvider>');
  return ctx;
}
