import { memo } from 'react';
import { compileSprite, type Palette, type SpriteRows } from '../pixel/sprite';
import { PLANT, PLANT_PALETTE } from './sprites';

/**
 * Hand-built pixel-art desk scene for /WELCOME.EXE. Pure SVG: no images,
 * crisp at any size, ~200 nodes. Purely decorative (aria-hidden).
 */
const C = {
  wall: '#141b18',
  ink: '#0a0e0c',
  g0: '#0d271b',
  g1: '#16412c',
  g2: '#236b46',
  g3: '#34a06a',
  g4: '#5fd394',
  cream: '#efe7cc',
  cream2: '#d4c9a6',
  cream3: '#a89d7c',
  p0: '#1f2b25',
  p1: '#2c3b33',
  p2: '#3d5146',
  p3: '#557061',
  note: '#e6dc9e',
};

function R({ x, y, w, h, f, o, className }: { x: number; y: number; w: number; h: number; f: string; o?: number; className?: string }) {
  return <rect x={x} y={y} width={w} height={h} fill={f} opacity={o} className={className} />;
}

function SpriteG({ rows, palette, x, y, scale }: { rows: SpriteRows; palette: Palette; x: number; y: number; scale: number }) {
  const s = compileSprite(rows, palette);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {s.layers.map((l) => (
        <path key={l.color} d={l.d} fill={l.color} />
      ))}
    </g>
  );
}

// deterministic pseudo-random so the skyline never changes between renders
function rand(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

const BUILDINGS = [
  { x: 44, w: 16, h: 58 },
  { x: 60, w: 12, h: 86 },
  { x: 72, w: 20, h: 50 },
  { x: 92, w: 16, h: 100 },
  { x: 118, w: 18, h: 70 },
  { x: 136, w: 12, h: 104 },
  { x: 148, w: 22, h: 62 },
  { x: 170, w: 16, h: 80 },
];
const SKY_TOP = 18;
const SKY_BOTTOM = 146;

function Skyline() {
  const lit: React.ReactNode[] = [];
  BUILDINGS.forEach((b, bi) => {
    const top = SKY_BOTTOM - b.h;
    for (let y = top + 5; y < SKY_BOTTOM - 4; y += 6) {
      for (let x = b.x + 3; x < b.x + b.w - 3; x += 4) {
        const r = rand(bi * 997 + x * 31 + y * 7);
        if (r > 0.58) lit.push(<rect key={`${x}-${y}`} x={x} y={y} width={2} height={3} fill={r > 0.9 ? C.cream2 : C.g4} />);
      }
    }
  });
  return (
    <g>
      {BUILDINGS.map((b, i) => (
        <g key={i}>
          <R x={b.x} y={SKY_BOTTOM - b.h} w={b.w} h={b.h} f={i % 2 ? C.g1 : '#123624'} />
          <R x={b.x} y={SKY_BOTTOM - b.h} w={b.w} h={2} f={C.g2} />
        </g>
      ))}
      <g className="scene-city-lights">{lit}</g>
      {/* antenna */}
      <R x={141} y={SKY_BOTTOM - 116} w={2} h={12} f={C.g2} />
      <R x={140} y={SKY_BOTTOM - 118} w={4} h={3} f={C.g4} />
    </g>
  );
}

function Book({ y, x, label, cover }: { y: number; x: number; label: string; cover: string }) {
  return (
    <g>
      <R x={x} y={y} w={78} h={13} f={C.ink} />
      <R x={x + 1} y={y + 1} w={58} h={11} f={cover} />
      <R x={x + 1} y={y + 1} w={58} h={1} f={C.p3} />
      <R x={x + 59} y={y + 1} w={18} h={11} f={C.cream2} />
      {[3, 6, 9].map((dy) => (
        <R key={dy} x={x + 60} y={y + dy} w={17} h={1} f={C.cream3} />
      ))}
      <R x={x + 4} y={y + 3} w={2} h={7} f={C.cream2} />
      <text x={x + 10} y={y + 10} className="scene-text" fontSize="8" fill={C.cream}>
        {label}
      </text>
    </g>
  );
}

function Keyboard() {
  const keys: React.ReactNode[] = [];
  for (let row = 0; row < 4; row++) {
    const count = row === 3 ? 0 : 15;
    for (let k = 0; k < count; k++) {
      keys.push(<rect key={`${row}-${k}`} x={182 + k * 8 + (row % 2) * 2} y={226 + row * 4} width={6} height={3} fill={C.p3} />);
    }
  }
  return (
    <g>
      <R x={176} y={221} w={132} h={26} f={C.ink} />
      <R x={177} y={222} w={130} h={24} f={C.p1} />
      <R x={177} y={222} w={130} h={2} f={C.p2} />
      {keys}
      <R x={214} y={239} w={56} h={3} f={C.p3} />
      <R x={182} y={239} w={28} h={3} f={C.p3} />
      <R x={274} y={239} w={28} h={3} f={C.p3} />
      <R x={177} y={244} w={130} h={2} f={C.p0} />
    </g>
  );
}

export const DeskScene = memo(function DeskScene({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 400 280"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMax meet"
    >
      <defs>
        <pattern id="ds-dither" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect width="1" height="1" fill={C.g1} />
          <rect x="1" y="1" width="1" height="1" fill={C.g1} />
        </pattern>
        <pattern id="ds-dither-dark" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect width="1" height="1" fill={C.ink} />
          <rect x="1" y="1" width="1" height="1" fill={C.ink} />
        </pattern>
        <pattern id="ds-scan" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect width="2" height="1" fill="#000" opacity="0.28" />
        </pattern>
        <radialGradient id="ds-glow" cx="0.6" cy="0.55" r="0.5">
          <stop offset="0" stopColor={C.g3} stopOpacity="0.22" />
          <stop offset="1" stopColor={C.g3} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* wall */}
      <R x={0} y={0} w={400} h={280} f={C.wall} />
      <R x={0} y={0} w={400} h={280} f="url(#ds-glow)" />
      {[24, 204, 290, 384].map((x) => (
        <R key={x} x={x} y={0} w={1} h={200} f="#18211d" />
      ))}

      {/* window with night city */}
      <R x={36} y={10} w={158} h={146} f={C.ink} />
      <R x={38} y={12} w={154} h={142} f={C.p1} />
      <R x={42} y={SKY_TOP - 2} w={146} h={SKY_BOTTOM - SKY_TOP + 4} f={C.ink} />
      <R x={44} y={SKY_TOP} w={142} h={SKY_BOTTOM - SKY_TOP} f={C.g0} />
      <R x={44} y={90} w={142} h={56} f="url(#ds-dither)" />
      {[
        [58, 26],
        [84, 40],
        [101, 24],
        [128, 36],
        [176, 28],
        [150, 48],
        [70, 58],
      ].map(([x, y]) => (
        <R key={`${x}${y}`} x={x} y={y} w={1} h={1} f={C.g4} />
      ))}
      {/* moon */}
      <R x={160} y={26} w={8} h={10} f={C.cream2} />
      <R x={158} y={28} w={12} h={6} f={C.cream2} />
      <R x={163} y={26} w={6} h={6} f={C.g0} />
      <Skyline />
      <R x={112} y={SKY_TOP} w={4} h={SKY_BOTTOM - SKY_TOP} f={C.p1} />
      <R x={112} y={SKY_TOP} w={1} h={SKY_BOTTOM - SKY_TOP} f={C.p2} />
      <R x={30} y={154} w={170} h={6} f={C.p2} />
      <R x={30} y={154} w={170} h={1} f={C.p3} />

      {/* poster */}
      <g transform="rotate(-1.5 336 76)">
        <R x={300} y={14} w={72} h={126} f={C.ink} />
        <R x={302} y={16} w={68} h={122} f="#111714" />
        <rect x={305.5} y={19.5} width={61} height={115} fill="none" stroke={C.cream3} strokeWidth="1" />
        {['A', 'BETTER', 'INTERNET', 'IS', 'POSSIBLE'].map((w, i) => (
          <text key={w} x={311} y={36 + i * 14} className="scene-text" fontSize="8.5" fill={C.cream2}>
            {w}
          </text>
        ))}
        <R x={311} y={112} w={10} h={2} f={C.g3} className="scene-blink" />
        <R x={328} y={10} w={16} h={8} f={C.cream3} o={0.8} />
      </g>

      {/* desk surface */}
      <R x={0} y={200} w={400} h={80} f={C.g1} />
      <R x={0} y={200} w={400} h={2} f={C.g2} />
      <R x={0} y={240} w={400} h={40} f="url(#ds-dither-dark)" />
      <R x={0} y={262} w={400} h={18} f={C.g0} o={0.6} />

      {/* plant (behind monitor edge, right) */}
      <g>
        <SpriteG rows={PLANT} palette={PLANT_PALETTE} x={317} y={144} scale={2} />
        <R x={318} y={170} w={40} h={6} f={C.ink} />
        <R x={319} y={171} w={38} h={4} f={C.cream2} />
        <R x={321} y={175} w={34} h={24} f={C.ink} />
        <R x={322} y={175} w={32} h={23} f={C.cream3} />
        <R x={322} y={175} w={8} h={23} f={C.cream2} />
        <R x={316} y={199} w={44} h={3} f="#0a1a12" o={0.6} />
      </g>

      {/* CRT monitor */}
      <g>
        <R x={170} y={100} w={14} h={90} f={C.p0} />
        <R x={178} y={86} w={126} h={114} f={C.ink} />
        <R x={180} y={88} w={122} h={110} f={C.p2} />
        <R x={180} y={88} w={122} h={3} f={C.p3} />
        <R x={180} y={88} w={3} h={110} f={C.p3} />
        <R x={299} y={88} w={3} h={110} f={C.p1} />
        <R x={180} y={195} w={122} h={3} f={C.p1} />
        <R x={190} y={97} w={102} h={82} f={C.ink} />
        <R x={193} y={100} w={96} h={76} f={C.g0} />
        <R x={193} y={100} w={96} h={76} f="url(#ds-scan)" />
        {['GOOD', 'IDEAS', 'BUILD', 'BETTER', 'WORLDS'].map((w, i) => (
          <text key={w} x={202} y={116 + i * 12} className="scene-text scene-screen-text" fontSize="9.5" fill={C.g4}>
            {w}
          </text>
        ))}
        <R x={252} y={161} w={7} h={2} f={C.g4} className="scene-blink" />
        <R x={193} y={100} w={96} h={2} f={C.g1} />
        {/* bezel details */}
        <R x={286} y={184} w={4} h={3} f={C.g4} className="scene-led" />
        {[196, 202, 208].map((x) => (
          <R key={x} x={x} y={185} w={4} h={2} f={C.p1} />
        ))}
        {/* stand */}
        <R x={218} y={198} w={46} h={8} f={C.ink} />
        <R x={220} y={198} w={42} h={6} f={C.p1} />
        <R x={206} y={205} w={70} h={6} f={C.ink} />
        <R x={208} y={205} w={66} h={4} f={C.p2} />
      </g>

      {/* sticky note */}
      <g transform="rotate(12 292 104)">
        <R x={272} y={88} w={42} h={36} f={C.ink} />
        <R x={273} y={89} w={40} h={34} f={C.note} />
        <R x={273} y={89} w={40} h={5} f="#d8cd88" />
        <text x={278} y={103} className="scene-text" fontSize="6.5" fill={C.ink}>
          KEEP
        </text>
        <text x={276} y={111} className="scene-text" fontSize="6.5" fill={C.ink}>
          BUILDING
        </text>
        <text x={288} y={119} className="scene-text" fontSize="6.5" fill={C.ink}>
          :)
        </text>
      </g>

      {/* books */}
      <Book x={96} y={158} label="CODE" cover={C.p1} />
      <Book x={90} y={171} label="GAME" cover={C.g1} />
      <Book x={98} y={184} label="CREATE" cover={C.p2} />
      <Book x={92} y={197} label="REPEAT" cover={C.p1} />
      <R x={90} y={210} w={86} h={3} f={C.ink} o={0.5} />

      <Keyboard />

      {/* mouse + cable */}
      <path d="M312 232 h-4 v-10 h-8 v-4" fill="none" stroke={C.ink} strokeWidth="1" />
      <R x={312} y={226} w={20} h={18} f={C.ink} />
      <R x={314} y={227} w={16} h={16} f={C.p2} />
      <R x={314} y={227} w={16} h={2} f={C.p3} />
      <R x={321} y={228} w={2} h={6} f={C.p1} />

      {/* mug */}
      <g>
        <g className="scene-steam">
          <R x={344} y={186} w={2} h={4} f={C.cream3} o={0.5} />
          <R x={346} y={180} w={2} h={4} f={C.cream3} o={0.4} />
          <R x={352} y={184} w={2} h={4} f={C.cream3} o={0.5} />
          <R x={350} y={178} w={2} h={4} f={C.cream3} o={0.35} />
        </g>
        <R x={336} y={194} w={34} h={44} f={C.ink} />
        <R x={337} y={196} w={32} h={41} f={C.cream} />
        <R x={337} y={196} w={32} h={3} f={C.cream3} />
        <R x={362} y={199} w={7} h={38} f={C.cream2} />
        <R x={369} y={204} w={9} h={24} f={C.ink} />
        <R x={370} y={206} w={6} h={20} f={C.cream2} />
        <R x={370} y={209} w={3} h={14} f={C.ink} />
        {['FUELED', 'BY', 'CHAI', '<3'].map((w, i) => (
          <text key={w} x={w.length > 3 ? 339 : 346} y={208 + i * 7} className="scene-text" fontSize="6" fill={C.ink}>
            {w}
          </text>
        ))}
      </g>

      {/* notebook + pencil */}
      <g transform="rotate(-9 92 240)">
        <R x={36} y={216} w={112} h={54} f={C.ink} />
        <R x={38} y={218} w={108} h={50} f={C.cream} />
        <R x={38} y={218} w={108} h={4} f={C.cream2} />
        {Array.from({ length: 13 }, (_, i) => (
          <R key={i} x={42 + i * 8} y={214} w={3} h={7} f={C.p3} />
        ))}
        {[
          ['Ideas', 50, 234],
          ['>> Plans', 58, 246],
          ['>> Progress', 66, 258],
        ].map(([t, x, y]) => (
          <text key={t as string} x={x as number} y={y as number} className="scene-text" fontSize="8" fill={C.ink}>
            {t}
          </text>
        ))}
      </g>
      <g transform="rotate(-24 250 258)">
        <R x={214} y={256} w={60} h={4} f={C.ink} />
        <R x={216} y={257} w={50} h={2} f={C.g3} />
        <R x={266} y={257} w={6} h={2} f={C.cream2} />
        <R x={214} y={257} w={2} h={2} f={C.cream3} />
      </g>
    </svg>
  );
});
