/**
 * Sprites are authored as arrays of strings. Each character is one pixel;
 * '.' (or space) is transparent, any other char is looked up in a palette.
 * Horizontal runs of the same colour are merged into one path segment, so a
 * sprite renders as one <path> per colour instead of hundreds of <rect>s.
 */
export type Palette = Record<string, string>;
export type SpriteRows = readonly string[];

export interface CompiledSprite {
  width: number;
  height: number;
  layers: { color: string; d: string }[];
}

const cache = new WeakMap<SpriteRows, Map<string, CompiledSprite>>();

export function compileSprite(rows: SpriteRows, palette: Palette): CompiledSprite {
  const key = JSON.stringify(palette);
  let byPalette = cache.get(rows);
  const hit = byPalette?.get(key);
  if (hit) return hit;

  const width = Math.max(...rows.map((r) => r.length));
  const height = rows.length;
  const paths = new Map<string, string[]>();

  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || ch === ' ' || !(ch in palette)) {
        x++;
        continue;
      }
      let run = 1;
      while (row[x + run] === ch) run++;
      const color = palette[ch];
      if (!paths.has(color)) paths.set(color, []);
      paths.get(color)!.push(`M${x} ${y}h${run}v1h-${run}z`);
      x += run;
    }
  });

  const compiled: CompiledSprite = {
    width,
    height,
    layers: [...paths.entries()].map(([color, segs]) => ({ color, d: segs.join('') })),
  };
  if (!byPalette) {
    byPalette = new Map();
    cache.set(rows, byPalette);
  }
  byPalette.set(key, compiled);
  return compiled;
}

/** Serialises a sprite to a standalone SVG string (used for CSS cursors). */
export function spriteToSvg(rows: SpriteRows, palette: Palette, scale = 1): string {
  const s = compileSprite(rows, palette);
  const body = s.layers.map((l) => `<path fill="${l.color}" d="${l.d}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s.width * scale}" height="${s.height * scale}" viewBox="0 0 ${s.width} ${s.height}" shape-rendering="crispEdges">${body}</svg>`;
}

export function svgDataUri(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
