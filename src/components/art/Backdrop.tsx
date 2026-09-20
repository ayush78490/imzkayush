import { memo } from 'react';
import { PixelSprite } from '../pixel/PixelSprite';
import { AVATAR, AVATAR_PALETTE, CLOUD_A, CLOUD_B, CLOUD_PALETTE } from './sprites';

const CLOUDS = [
  { s: CLOUD_A, x: '-2%', y: '14%', px: 5, d: 0 },
  { s: CLOUD_B, x: '-1%', y: '55%', px: 6, d: 1 },
  { s: CLOUD_A, x: '27%', y: '80%', px: 4, d: 2 },
  { s: CLOUD_B, x: '55%', y: '84%', px: 5, d: 1 },
  { s: CLOUD_A, x: '82%', y: '56%', px: 5, d: 0 },
  { s: CLOUD_B, x: '88%', y: '3%', px: 4, d: 2 },
  { s: CLOUD_B, x: '44%', y: '2%', px: 3, d: 0 },
];

/** Desktop wallpaper: pixel clouds drifting very slowly over halftone green. */
export const Clouds = memo(function Clouds() {
  return (
    <div className="clouds" aria-hidden="true">
      {CLOUDS.map((c, i) => (
        <PixelSprite
          key={i}
          rows={c.s}
          palette={CLOUD_PALETTE}
          scale={c.px}
          className={`cloud cloud--d${c.d}`}
          style={{ left: c.x, top: c.y }}
        />
      ))}
    </div>
  );
});

/** Mascot in the bottom-right corner of the desktop. */
export const Mascot = memo(function Mascot() {
  return (
    <div className="mascot" aria-hidden="true">
      <p className="mascot__quote">
        GOOD
        <br />
        PEOPLE
        <br />
        BUILD
        <br />
        GREAT
        <br />
        THINGS
        <br />—
      </p>
      <PixelSprite rows={AVATAR} palette={AVATAR_PALETTE} className="mascot__sprite" />
    </div>
  );
});
