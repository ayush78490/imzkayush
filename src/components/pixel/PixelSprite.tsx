import { memo } from 'react';
import { compileSprite, type Palette, type SpriteRows } from './sprite';

interface PixelSpriteProps {
  rows: SpriteRows;
  palette?: Palette;
  /** Rendered pixel size of one sprite pixel. Omit to size with CSS. */
  scale?: number;
  className?: string;
  title?: string;
  style?: React.CSSProperties;
}

const DEFAULT_PALETTE: Palette = { '#': 'currentColor' };

export const PixelSprite = memo(function PixelSprite({
  rows,
  palette = DEFAULT_PALETTE,
  scale,
  className,
  title,
  style,
}: PixelSpriteProps) {
  const s = compileSprite(rows, palette);
  return (
    <svg
      className={className}
      viewBox={`0 0 ${s.width} ${s.height}`}
      width={scale ? s.width * scale : undefined}
      height={scale ? s.height * scale : undefined}
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
      style={style}
    >
      {s.layers.map((l) => (
        <path key={l.color} d={l.d} style={{ fill: l.color }} />
      ))}
    </svg>
  );
});
