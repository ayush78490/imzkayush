/**
 * Breakage effects for the hammer (lazy-loaded by ./hammer on first use).
 *
 *  crackScreen  – cracked monitor glass at a point: jagged rays, branches,
 *                 spider-web rings, LCD ink bleed and dead pixel columns.
 *                 Pure SVG, drawn once; no per-frame work at all.
 *  breakPixels  – knocks a ragged cluster of screen pixels out (leaving dead
 *                 holes) and lets them fall and pile up on the bottom edge of
 *                 the monitor. A requestAnimationFrame loop runs only while
 *                 something is still falling.
 *
 * Damage "repairs" itself after a while, and resets on window resize.
 */
import { playSound } from '../state/sound';
import './effects.css';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)];
const r1 = (v: number) => Math.round(v * 10) / 10;

/* ===================================================================== */
/*  Cracked glass                                                         */
/* ===================================================================== */

const SVG_NS = 'http://www.w3.org/2000/svg';
const CRACK_LIFE_MS = 12_000;
const MAX_CRACKS = 5;
const DEAD_LINE_COLORS = ['#ff2bd6', '#2bf0ff', '#ffffff', '#0b0b0b', '#39ff6a', '#ffe14a'];

let crackLayer: SVGSVGElement | null = null;

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

function ensureCrackLayer(): SVGSVGElement {
  if (crackLayer?.isConnected) return crackLayer;
  const svg = el('svg', { class: 'fx-cracks', 'aria-hidden': 'true' });
  const defs = el('defs', {});
  const grad = el('radialGradient', { id: 'fx-bleed' });
  [
    ['0%', '#000', 0.9],
    ['40%', '#05030a', 0.75],
    ['58%', '#3b0a5a', 0.4],
    ['72%', '#0a6b6b', 0.22],
    ['100%', '#000', 0],
  ].forEach(([offset, color, opacity]) =>
    grad.appendChild(el('stop', { offset, 'stop-color': color, 'stop-opacity': opacity })),
  );
  defs.appendChild(grad);
  svg.appendChild(defs);
  document.body.appendChild(svg);
  crackLayer = svg;
  return svg;
}

/** Point at distance `d` along a polyline, or null if the line is shorter. */
function pointAt(pts: [number, number][], d: number): [number, number] | null {
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const seg = Math.hypot(bx - ax, by - ay);
    if (acc + seg >= d) {
      const t = (d - acc) / seg;
      return [ax + (bx - ax) * t, ay + (by - ay) * t];
    }
    acc += seg;
  }
  return null;
}

const toPath = (pts: [number, number][]) => 'M' + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L');

export function crackScreen(x: number, y: number) {
  const svg = ensureCrackLayer();
  const W = window.innerWidth;
  const H = window.innerHeight;
  const still = reducedMotion();
  const g = el('g', { class: still ? 'fx-crack' : 'fx-crack is-new' });

  // LCD damage under the glass: an ink blot and a few dead pixel columns
  g.appendChild(el('circle', { cx: r1(x), cy: r1(y), r: r1(rnd(45, 95)), fill: 'url(#fx-bleed)' }));
  const lines = Math.round(rnd(3, 6));
  for (let i = 0; i < lines; i++) {
    const lx = Math.round(x + rnd(-60, 60));
    const top = Math.random() < 0.35 ? 0 : Math.max(0, y - rnd(0, 120));
    g.appendChild(
      el('rect', {
        x: lx,
        y: Math.round(top),
        width: pick([1, 1, 2, 3]),
        height: Math.round(H - top),
        fill: pick(DEAD_LINE_COLORS),
        opacity: r1(rnd(0.35, 0.75)),
      }),
    );
  }
  if (Math.random() < 0.6) {
    const ly = Math.round(y + rnd(-40, 40));
    g.appendChild(el('rect', { x: 0, y: ly, width: W, height: 1, fill: pick(DEAD_LINE_COLORS), opacity: 0.5 }));
  }

  // rays
  const maxR = Math.hypot(W, H) * rnd(0.22, 0.42);
  const n = Math.round(rnd(11, 16));
  const rays: [number, number][][] = [];
  let branches = '';
  for (let i = 0; i < n; i++) {
    const base = (i / n) * Math.PI * 2 + rnd(-0.2, 0.2);
    const len = maxR * rnd(0.3, 1);
    const pts: [number, number][] = [[x, y]];
    let a = base;
    let px = x;
    let py = y;
    let travelled = 0;
    while (travelled < len) {
      const step = rnd(12, 44);
      a = (a + rnd(-0.32, 0.32)) * 0.7 + base * 0.3;
      px += Math.cos(a) * step;
      py += Math.sin(a) * step;
      travelled += step;
      pts.push([px, py]);
      // the odd side branch
      if (travelled > 30 && Math.random() < 0.22) {
        const b: [number, number][] = [[px, py]];
        let ba = a + pick([-1, 1]) * rnd(0.5, 1.1);
        let bx = px;
        let by = py;
        for (let k = 0, m = Math.round(rnd(2, 4)); k < m; k++) {
          ba += rnd(-0.3, 0.3);
          const s = rnd(8, 26);
          bx += Math.cos(ba) * s;
          by += Math.sin(ba) * s;
          b.push([bx, by]);
        }
        branches += toPath(b);
      }
    }
    rays.push(pts);
  }

  // spider-web rings between neighbouring rays
  let rings = '';
  for (const radius of [rnd(16, 28), rnd(44, 75), rnd(105, 165), rnd(190, 260)]) {
    for (let i = 0; i < n; i++) {
      if (Math.random() < 0.25) continue;
      const p = pointAt(rays[i], radius);
      const q = pointAt(rays[(i + 1) % n], radius);
      if (!p || !q) continue;
      const k = rnd(0.86, 0.97); // bow inwards, like real glass
      const mx = x + ((p[0] + q[0]) / 2 - x) * k;
      const my = y + ((p[1] + q[1]) / 2 - y) * k;
      rings += `M${r1(p[0])} ${r1(p[1])}Q${r1(mx)} ${r1(my)} ${r1(q[0])} ${r1(q[1])}`;
    }
  }

  // shadow first (gives the crack depth), then the bright edge
  const shadow = el('g', { class: 'fx-crack__shadow', transform: 'translate(1 1)' });
  const light = el('g', { class: 'fx-crack__light' });
  for (const pts of rays) {
    const d = toPath(pts);
    shadow.appendChild(el('path', { d, pathLength: 1 }));
    light.appendChild(el('path', { d, pathLength: 1 }));
  }
  g.appendChild(shadow);
  g.appendChild(light);
  g.appendChild(el('path', { class: 'fx-crack__fine', d: branches + rings }));

  // shattered impact point
  const shard: string[] = [];
  for (let i = 0, m = 8; i < m; i++) {
    const a = (i / m) * Math.PI * 2 + rnd(-0.25, 0.25);
    const r = rnd(5, 15);
    shard.push(`${r1(x + Math.cos(a) * r)},${r1(y + Math.sin(a) * r)}`);
  }
  g.appendChild(el('polygon', { class: 'fx-crack__impact', points: shard.join(' ') }));

  if (!still) g.appendChild(el('rect', { class: 'fx-crack__flash', x: 0, y: 0, width: W, height: H }));

  svg.appendChild(g);
  const all = svg.querySelectorAll('.fx-crack');
  if (all.length > MAX_CRACKS) all[0].remove();

  playSound('crack');
  if (!still) shake();
  window.setTimeout(() => {
    g.classList.add('is-fading');
    window.setTimeout(() => g.remove(), 900);
  }, CRACK_LIFE_MS);
}

function shake() {
  const os = document.querySelector('.os');
  if (!os) return;
  os.classList.remove('fx-shake');
  void (os as HTMLElement).offsetWidth; // restart the animation
  os.classList.add('fx-shake');
  window.setTimeout(() => os.classList.remove('fx-shake'), 360);
}

/* ===================================================================== */
/*  Broken pixels                                                         */
/* ===================================================================== */

/** Size of one "screen pixel" that breaks off, in CSS px. */
const B = 6;
const GRAVITY = 0.42;
const MAX_FALL = 13;
const MAX_PILE = 140;
const REPAIR_AFTER_MS = 15_000;
const HOLE = '#050605';
const STUCK = ['#ff2bd6', '#2bf0ff', '#39ff6a'];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  c: string;
  delay: number;
}

let staticCv: HTMLCanvasElement | null = null;
let dynCv: HTMLCanvasElement | null = null;
let sctx: CanvasRenderingContext2D | null = null;
let dctx: CanvasRenderingContext2D | null = null;
let pile = new Float32Array(0);
let broken = new Set<number>();
let particles: Particle[] = [];
let raf = 0;
let floorY = 0;
let repairTimer: number | undefined;

function makeCanvas(cls: string) {
  const cv = document.createElement('canvas');
  cv.className = cls;
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  return cv;
}

function sizeCanvases() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  for (const cv of [staticCv!, dynCv!]) {
    cv.width = Math.round(window.innerWidth * dpr);
    cv.height = Math.round(window.innerHeight * dpr);
    const c = cv.getContext('2d')!;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.imageSmoothingEnabled = false;
  }
  pile = new Float32Array(Math.ceil(window.innerWidth / B) + 1);
  broken = new Set();
}

function ensureCanvases() {
  if (staticCv?.isConnected) return;
  staticCv = makeCanvas('fx-pixels');
  dynCv = makeCanvas('fx-pixels fx-pixels--falling');
  sctx = staticCv.getContext('2d');
  dctx = dynCv.getContext('2d');
  sizeCanvases();
  window.addEventListener('resize', () => {
    cancelAnimationFrame(raf);
    raf = 0;
    particles = [];
    sizeCanvases(); // resizing clears the canvases, which is the repair
  });
}

/** What colour is the screen at this point? Background, or sometimes the text colour. */
function sampleColor(x: number, y: number, cache: Map<Element, CSSStyleDeclaration>): string {
  let node = document.elementFromPoint(x, y);
  if (!node) return '#2f9e63';
  const styleOf = (e: Element) => {
    let s = cache.get(e);
    if (!s) cache.set(e, (s = getComputedStyle(e)));
    return s;
  };
  if (Math.random() < 0.22) {
    const c = styleOf(node).color;
    if (c) return c;
  }
  while (node) {
    const bg = styleOf(node).backgroundColor;
    if (bg && bg !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(bg)) return bg;
    node = node.parentElement;
  }
  return '#2f9e63';
}

export function breakPixels(x: number, y: number, strength: number) {
  ensureCanvases();
  window.clearTimeout(repairTimer);
  staticCv!.classList.remove('is-fading');
  dynCv!.classList.remove('is-fading');

  const os = document.querySelector('.os');
  floorY = os ? os.getBoundingClientRect().bottom - 3 : window.innerHeight;

  const s = Math.min(strength, 12);
  const radius = 10 + s * 5;
  const want = 6 + s * 5;
  const gx0 = Math.floor(x / B);
  const gy0 = Math.floor(y / B);
  const reach = Math.ceil(radius / B);
  const cols = pile.length;

  // a ragged cluster of not-yet-broken cells around the blow
  const cells: [number, number][] = [];
  for (let gy = gy0 - reach; gy <= gy0 + reach; gy++) {
    for (let gx = gx0 - reach; gx <= gx0 + reach; gx++) {
      if (gx < 0 || gy < 0 || gx >= cols || gy * B >= floorY) continue;
      const key = gy * 100_000 + gx;
      if (broken.has(key)) continue;
      const near = 1 - (Math.hypot(gx - gx0, gy - gy0) * B) / radius + rnd(-0.35, 0.35);
      if (near > 0.3) cells.push([gx, gy]);
    }
  }
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const take = cells.slice(0, want);
  if (!take.length) return;

  // read colours before painting holes over them
  const cache = new Map<Element, CSSStyleDeclaration>();
  const colors = take.map(([gx, gy]) => sampleColor(gx * B + B / 2, gy * B + B / 2, cache));

  const still = reducedMotion();
  take.forEach(([gx, gy], i) => {
    broken.add(gy * 100_000 + gx);
    sctx!.fillStyle = HOLE;
    sctx!.fillRect(gx * B, gy * B, B, B);
    if (Math.random() < 0.12) {
      sctx!.fillStyle = pick(STUCK);
      sctx!.fillRect(gx * B + (Math.random() < 0.5 ? 0 : B - 1), gy * B, 1, B);
    }
    const p: Particle = {
      x: gx * B,
      y: gy * B,
      vx: ((gx - gx0) * B * rnd(0.5, 2)) / radius + rnd(-0.8, 0.8),
      vy: rnd(-3.2, -0.6),
      c: colors[i],
      delay: Math.floor(rnd(0, 10)),
    };
    if (still) land(p, Math.round(p.x / B));
    else particles.push(p);
  });

  playSound('crumble');
  if (still) scheduleRepair();
  else if (!raf) raf = requestAnimationFrame(frame);
}

/** Settle a pixel on the pile, letting it roll off steeper neighbours like sand. */
function land(p: Particle, col: number) {
  const cols = pile.length;
  col = Math.max(0, Math.min(cols - 1, col));
  for (let i = 0; i < 4; i++) {
    const l = col > 0 && pile[col - 1] + B <= pile[col] ? col - 1 : -1;
    const r = col < cols - 1 && pile[col + 1] + B <= pile[col] ? col + 1 : -1;
    if (l < 0 && r < 0) break;
    col = l >= 0 && r >= 0 ? (Math.random() < 0.5 ? l : r) : Math.max(l, r);
  }
  if (pile[col] >= MAX_PILE) return;
  const top = floorY - pile[col] - B;
  sctx!.fillStyle = p.c;
  sctx!.fillRect(col * B, top, B, B);
  sctx!.fillStyle = 'rgba(0,0,0,0.28)';
  sctx!.fillRect(col * B, top + B - 1, B, 1);
  pile[col] += B;
}

function frame() {
  const W = window.innerWidth;
  dctx!.clearRect(0, 0, W, window.innerHeight);
  let alive = 0;
  for (const p of particles) {
    if (p.delay < 0) continue; // already landed
    if (p.delay > 0) {
      // loose pixel wobbling before it lets go
      p.delay--;
      dctx!.fillStyle = p.c;
      dctx!.fillRect(Math.round(p.x + rnd(-1, 1)), Math.round(p.y), B, B);
      alive++;
      continue;
    }
    p.vy = Math.min(p.vy + GRAVITY, MAX_FALL);
    p.vx *= 0.99;
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0) {
      p.x = 0;
      p.vx = -p.vx * 0.4;
    } else if (p.x > W - B) {
      p.x = W - B;
      p.vx = -p.vx * 0.4;
    }
    const col = Math.round(p.x / B);
    const ground = floorY - (pile[Math.max(0, Math.min(pile.length - 1, col))] ?? 0) - B;
    if (p.y >= ground) {
      land(p, col);
      p.delay = -1;
      continue;
    }
    dctx!.fillStyle = p.c;
    dctx!.fillRect(Math.round(p.x), Math.round(p.y), B, B);
    alive++;
  }
  if (alive) {
    raf = requestAnimationFrame(frame);
  } else {
    raf = 0;
    particles = [];
    scheduleRepair();
  }
}

/** After a quiet spell the monitor "self-repairs": fade out, then wipe. */
function scheduleRepair() {
  window.clearTimeout(repairTimer);
  repairTimer = window.setTimeout(() => {
    staticCv?.classList.add('is-fading');
    dynCv?.classList.add('is-fading');
    repairTimer = window.setTimeout(() => {
      if (!staticCv || !dynCv) return;
      sizeCanvases();
      staticCv.classList.remove('is-fading');
      dynCv.classList.remove('is-fading');
    }, 1000);
  }, REPAIR_AFTER_MS);
}
