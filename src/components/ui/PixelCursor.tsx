import { useEffect } from 'react';
import { CURSOR_HAMMER, CURSOR_HAMMER_FACE } from '../pixel/icons';
import { compileSprite, svgDataUri } from '../pixel/sprite';

const PAL = {
  k: '#101512',
  w: '#f3ecd4',
  h: '#d9ddd5',
  g: '#9ba39c',
  d: '#6b736c',
  b: '#b07a45',
  r: '#7a4a26',
};

/** Canvas the rotated sprite is drawn on, in sprite pixels, and its on-screen scale. */
const BOX = 20;
const SCALE = 2;

/** Resting pose (head cocked back) and the swing pose shown for a moment on each click. */
const REST_DEG = -30;
const HIT_DEG = -72;

/**
 * Renders the hammer sprite rotated by `deg` and returns a CSS cursor value
 * whose hotspot sits exactly on the striking face, so the face always lands
 * where the click happens, whichever pose is showing.
 */
function hammerCursor(deg: number, fallback: string): string {
  const s = compileSprite(CURSOR_HAMMER, PAL);
  const cx = s.width / 2;
  const cy = s.height / 2;
  const body = s.layers.map((l) => `<path fill="${l.color}" d="${l.d}"/>`).join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${BOX * SCALE}" height="${BOX * SCALE}" viewBox="0 0 ${BOX} ${BOX}" shape-rendering="crispEdges">` +
    `<g transform="translate(${BOX / 2} ${BOX / 2}) rotate(${deg}) translate(${-cx} ${-cy})">${body}</g></svg>`;

  const rad = (deg * Math.PI) / 180;
  const [fx, fy] = [CURSOR_HAMMER_FACE[0] - cx, CURSOR_HAMMER_FACE[1] - cy];
  const hx = (fx * Math.cos(rad) - fy * Math.sin(rad) + BOX / 2) * SCALE;
  const hy = (fx * Math.sin(rad) + fy * Math.cos(rad) + BOX / 2) * SCALE;
  const clamp = (v: number) => Math.min(BOX * SCALE - 1, Math.max(0, Math.round(v)));
  return `url("${svgDataUri(svg)}") ${clamp(hx)} ${clamp(hy)}, ${fallback}`;
}

/**
 * The site cursor is a pixel hammer (fine pointers only; touch keeps native
 * behaviour). Exposed as CSS custom properties: --cursor-default,
 * --cursor-pointer and --cursor-hammer-hit (the swing pose, shown briefly on
 * every click by src/effects/hammer.ts).
 */
export function PixelCursor() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const root = document.documentElement;
    root.style.setProperty('--cursor-default', hammerCursor(REST_DEG, 'default'));
    root.style.setProperty('--cursor-pointer', hammerCursor(REST_DEG, 'pointer'));
    root.style.setProperty('--cursor-hammer-hit', hammerCursor(HIT_DEG, 'default'));
    root.classList.add('has-pixel-cursor');
    return () => root.classList.remove('has-pixel-cursor');
  }, []);
  return null;
}
