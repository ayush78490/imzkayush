/**
 * Drag-to-move and drag-to-resize for a window inside `.desktop`.
 *
 * The window starts docked (it fills its slot). The first drag or resize
 * "undocks" it: from then on it is absolutely positioned with an explicit
 * rect. During a gesture the DOM is updated directly, so the app inside
 * doesn't re-render on every pointer move. React state is only written when
 * the gesture ends.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';
export const RESIZE_DIRS: ResizeDir[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const MIN_W = 360;
const MIN_H = 260;
/** How much of the title bar must stay on screen so the window can always be grabbed back. */
const KEEP_VISIBLE = 96;
const BAR_H = 40;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));

function fitInto(r: Rect, dw: number, dh: number): Rect {
  const w = clamp(r.w, Math.min(MIN_W, dw), dw);
  const h = clamp(r.h, Math.min(MIN_H, dh), dh);
  return {
    w,
    h,
    x: clamp(r.x, KEEP_VISIBLE - w, dw - KEEP_VISIBLE),
    y: clamp(r.y, 0, dh - BAR_H),
  };
}

function apply(el: HTMLElement, r: Rect) {
  el.style.left = `${r.x}px`;
  el.style.top = `${r.y}px`;
  el.style.width = `${r.w}px`;
  el.style.height = `${r.h}px`;
}

export function useFloatingWindow(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const [rect, setRect] = useState<Rect | null>(null);
  const cleanup = useRef<(() => void) | null>(null);

  const begin = useCallback(
    (e: React.PointerEvent, mode: 'move' | ResizeDir) => {
      const el = ref.current;
      const desk = el?.closest<HTMLElement>('.desktop');
      if (!enabled || !el || !desk || e.button !== 0) return;
      // Clicks on the window buttons are not drags.
      if (mode === 'move' && (e.target as Element).closest('button')) return;
      e.preventDefault();

      const dr = desk.getBoundingClientRect();
      const wr = el.getBoundingClientRect();
      const start: Rect = rect ?? { x: wr.left - dr.left, y: wr.top - dr.top, w: wr.width, h: wr.height };
      const dw = desk.clientWidth;
      const dh = desk.clientHeight;
      const px = e.clientX;
      const py = e.clientY;
      let current = start;

      // Undock right away so the window doesn't jump when the pointer moves.
      if (!rect) setRect(start);
      document.body.classList.add('is-win-gesture', `is-win-${mode === 'move' ? 'moving' : 'resizing'}`);
      document.body.dataset.winCursor = mode;

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - px;
        const dy = ev.clientY - py;
        if (mode === 'move') {
          current = fitInto({ ...start, x: start.x + dx, y: start.y + dy }, dw, dh);
        } else {
          let { x, y, w, h } = start;
          if (mode.includes('e')) w = clamp(start.w + dx, MIN_W, dw - start.x);
          if (mode.includes('s')) h = clamp(start.h + dy, MIN_H, dh - start.y);
          if (mode.includes('w')) {
            const nx = clamp(start.x + dx, 0, start.x + start.w - MIN_W);
            w = start.w + (start.x - nx);
            x = nx;
          }
          if (mode.includes('n')) {
            const ny = clamp(start.y + dy, 0, start.y + start.h - MIN_H);
            h = start.h + (start.y - ny);
            y = ny;
          }
          current = { x, y, w, h };
        }
        apply(el, current);
      };

      const end = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        document.body.classList.remove('is-win-gesture', 'is-win-moving', 'is-win-resizing');
        delete document.body.dataset.winCursor;
        cleanup.current = null;
        setRect(current);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
      cleanup.current = end;
    },
    [enabled, rect, ref],
  );

  // Don't leave a gesture half-finished if the window unmounts mid-drag.
  useEffect(() => () => cleanup.current?.(), []);

  // Keep the window on screen when the browser is resized.
  useEffect(() => {
    if (!rect || !enabled) return;
    const onResize = () => {
      const desk = ref.current?.closest<HTMLElement>('.desktop');
      if (!desk) return;
      setRect((r) => (r ? fitInto(r, desk.clientWidth, desk.clientHeight) : r));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [rect, enabled, ref]);

  const floating = enabled && rect !== null;
  const style: React.CSSProperties | undefined = floating
    ? { left: rect.x, top: rect.y, width: rect.w, height: rect.h }
    : undefined;

  return {
    floating,
    style,
    onBarPointerDown: (e: React.PointerEvent) => begin(e, 'move'),
    onResizePointerDown: (e: React.PointerEvent, dir: ResizeDir) => begin(e, dir),
  };
}
