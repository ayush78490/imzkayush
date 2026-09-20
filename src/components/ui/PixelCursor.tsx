import { useEffect } from 'react';
import { CURSOR_ARROW, CURSOR_HAND } from '../pixel/icons';
import { spriteToSvg, svgDataUri } from '../pixel/sprite';

const PAL = { k: '#101512', w: '#f3ecd4' };

/**
 * Generates pixel cursors from sprites and exposes them as CSS custom
 * properties (--cursor-default / --cursor-pointer). Only applied on devices
 * with a fine pointer; touch devices keep native behaviour.
 */
export function PixelCursor() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const root = document.documentElement;
    const arrow = svgDataUri(spriteToSvg(CURSOR_ARROW, PAL, 2));
    const hand = svgDataUri(spriteToSvg(CURSOR_HAND, PAL, 2));
    root.style.setProperty('--cursor-default', `url("${arrow}") 0 0, default`);
    root.style.setProperty('--cursor-pointer', `url("${hand}") 9 0, pointer`);
    root.classList.add('has-pixel-cursor');
    return () => root.classList.remove('has-pixel-cursor');
  }, []);
  return null;
}
