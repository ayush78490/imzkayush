import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NAV_ITEMS } from '../../apps/registry';
import { useMediaQuery } from '../../state/hooks';
import { useOS } from '../../state/os';
import { navigate } from '../../state/router';
import { PixelIcon } from '../pixel/PixelIcon';
import type { IconName } from '../pixel/icons';

const ICONS: { label: string; path: string; icon: IconName }[] = [
  { label: 'WELCOME.EXE', path: '/', icon: 'computer' },
  ...NAV_ITEMS.map((n) => ({ label: n.exe, path: n.path, icon: n.icon })),
];

/** Size of one icon cell; keep in sync with .desk-icon in shell.css. */
const CELL_W = 120;
const CELL_H = 96;
const ROW_GAP = 6;
/** Pointer travel (px) before a press becomes a drag rather than a click. */
const DRAG_THRESHOLD = 4;
const STORAGE_KEY = 'ayush_os_icon_positions';
/** Fired by the Start menu's ARRANGE ICONS item. */
export const ARRANGE_ICONS_EVENT = 'ayush-os:arrange-icons';

type Pos = { x: number; y: number };
type Positions = Record<string, Pos>;

function loadPositions(): Positions {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Positions) : {};
  } catch {
    return {};
  }
}

function savePositions(p: Positions) {
  try {
    if (Object.keys(p).length) localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage blocked: positions just last for this visit */
  }
}

/** Default arrangement: top-to-bottom columns, starting at the left edge. */
function defaultPos(index: number, height: number): Pos {
  const perCol = Math.max(1, Math.floor((height + ROW_GAP) / (CELL_H + ROW_GAP)));
  return { x: Math.floor(index / perCol) * CELL_W, y: (index % perCol) * (CELL_H + ROW_GAP) };
}

const clampTo = (p: Pos, w: number, h: number): Pos => ({
  x: Math.min(Math.max(p.x, 0), Math.max(0, w - CELL_W)),
  y: Math.min(Math.max(p.y, 0), Math.max(0, h - CELL_H)),
});

/**
 * Desktop shortcuts, always on the desktop behind any open window.
 * Like a real desktop: click selects, double-click opens, and each icon can be
 * dragged anywhere on the desktop (wide screens). Touch taps and keyboard
 * activation (Enter / Space) open straight away.
 */
export function DesktopIcons() {
  const { state, setMain } = useOS();
  const wide = useMediaQuery('(min-width: 901px)');
  const [selected, setSelected] = useState<string | null>(null);
  const [positions, setPositions] = useState<Positions>(loadPositions);
  const [dragging, setDragging] = useState<string | null>(null);
  const [area, setArea] = useState<{ w: number; h: number } | null>(null);
  const ref = useRef<HTMLUListElement>(null);
  const pointerType = useRef('mouse');
  const justDragged = useRef(false);

  // Track the free desktop area so icons stay inside it.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!wide || !el) return;
    const measure = () => setArea({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [wide]);

  // Start menu → ARRANGE ICONS puts everything back in its default place.
  useEffect(() => {
    const arrange = () => {
      setPositions({});
      savePositions({});
    };
    window.addEventListener(ARRANGE_ICONS_EVENT, arrange);
    return () => window.removeEventListener(ARRANGE_ICONS_EVENT, arrange);
  }, []);

  // Clicking anywhere else on the screen clears the selection.
  useEffect(() => {
    if (!selected) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setSelected(null);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [selected]);

  const open = (path: string) => {
    navigate(path);
    if (state.main !== 'open') setMain('open');
    setSelected(null);
  };

  const posFor = (label: string, index: number): Pos | null => {
    if (!area) return null;
    return clampTo(positions[label] ?? defaultPos(index, area.h), area.w, area.h);
  };

  const startDrag = (e: React.PointerEvent, label: string, index: number) => {
    pointerType.current = e.pointerType;
    const from = posFor(label, index);
    if (!wide || !area || !from || e.button !== 0) return;
    const px = e.clientX;
    const py = e.clientY;
    let moved = false;
    let current = from;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - px;
      const dy = ev.clientY - py;
      if (!moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      if (!moved) {
        moved = true;
        setDragging(label);
        setSelected(label);
        document.body.classList.add('is-icon-dragging');
      }
      current = clampTo({ x: from.x + dx, y: from.y + dy }, area.w, area.h);
      setPositions((p) => ({ ...p, [label]: current }));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (!moved) return;
      document.body.classList.remove('is-icon-dragging');
      // Swallow the click the browser fires right after this pointerup (if any).
      justDragged.current = true;
      window.setTimeout(() => (justDragged.current = false), 0);
      setDragging(null);
      setPositions((p) => {
        const next = { ...p, [label]: current };
        savePositions(next);
        return next;
      });
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  return (
    <nav className="desk-icons" aria-label="Desktop">
      <ul className={`desk-icons__grid${wide ? ' is-free' : ''}`} ref={ref}>
        {ICONS.map((i, index) => {
          const pos = wide ? posFor(i.label, index) : null;
          return (
            <li
              key={i.label}
              className={dragging === i.label ? 'is-dragging' : undefined}
              style={pos ? { left: pos.x, top: pos.y } : wide ? { visibility: 'hidden' } : undefined}
            >
              <button
                type="button"
                className={`desk-icon${selected === i.label ? ' is-selected' : ''}`}
                aria-label={`Open ${i.label}`}
                onPointerDown={(e) => startDrag(e, i.label, index)}
                onClick={(e) => {
                  // The click that ends a drag is not a click on the icon.
                  if (justDragged.current) {
                    justDragged.current = false;
                    return;
                  }
                  // detail === 0 means keyboard activation; touch/pen taps open directly.
                  if (e.detail === 0 || pointerType.current !== 'mouse') open(i.path);
                  else setSelected(i.label);
                }}
                onDoubleClick={() => open(i.path)}
              >
                <span className="desk-icon__img">
                  <PixelIcon name={i.icon} px={3} />
                </span>
                <span className="desk-icon__label">{i.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
