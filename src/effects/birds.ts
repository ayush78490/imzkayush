/**
 * Pixel birds that fly across the desktop. Hit one with the hammer and it
 * drops out of the sky, tumbles to the bottom of the monitor, lies there for
 * a moment and fades away.
 *
 * Cheap by construction:
 *  - flight is a Web Animations transform (runs on the compositor);
 *  - wing flaps are a 2-frame background step on a ~30px element;
 *  - at most MAX_BIRDS at once, none spawned while the tab is hidden or the
 *    screensaver is up; no frame loop anywhere.
 *
 * startBirds() returns a function that stops everything and cleans up.
 */
import { spriteToSvg, svgDataUri, type SpriteRows } from '../components/pixel/sprite';
import { playSound } from '../state/sound';
import './birds.css';

const MAX_BIRDS = 3;
const FIRST_BIRD_MS = 2500;
const SPAWN_MIN_MS = 5000;
const SPAWN_MAX_MS = 12000;
const BODY_LINGER_MS = 6000;
/** Transparent padding around each bird so it's easier to hit. */
const HIT_PAD = 10;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/* ---------------- sprites (silhouette + light outline, generated) ---------------- */

const WINGS_UP: SpriteRows = [
  'k.........k',
  'kk.......kk',
  '.kk.....kk.',
  '..kk.k.kk..',
  '...kkkkk...',
  '.....k.....',
];
const WINGS_DOWN: SpriteRows = [
  '...........',
  '....kkk....',
  '..kkkkkkk..',
  '.kk..k..kk.',
  'kk.......kk',
  'k.........k',
];
const DEAD: SpriteRows = [
  '...k...k...',
  '..k.k.k.k..',
  '.kkkkkkkkk.',
  'kk..kkk..kk',
  '.....k.....',
  '...........',
];

/** Adds a 1px light outline around the ink so birds read on dark windows too. */
function outlined(rows: SpriteRows): string[] {
  const h = rows.length + 2;
  const w = rows[0].length + 2;
  const at = (x: number, y: number) => rows[y - 1]?.[x - 1] === 'k';
  const out: string[] = [];
  for (let y = 0; y < h; y++) {
    let row = '';
    for (let x = 0; x < w; x++) {
      if (at(x, y)) row += 'k';
      else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) row += 'o';
      else row += '.';
    }
    out.push(row);
  }
  return out;
}

const PAL = { k: '#151a17', o: 'rgba(239, 231, 204, 0.85)' };
const UP = outlined(WINGS_UP);
const DOWN = outlined(WINGS_DOWN);
const SPRITE_W = UP[0].length;
const SPRITE_H = UP.length;
/** Both flap frames side by side, used as a stepped background. */
const SHEET = svgDataUri(spriteToSvg(UP.map((r, i) => r + DOWN[i]), PAL));
const DEAD_IMG = svgDataUri(spriteToSvg(outlined(DEAD), PAL));

/* ---------------- birds ---------------- */

interface Bird {
  el: HTMLDivElement;
  sprite: HTMLDivElement;
  flight: Animation;
  dead: boolean;
}

export function startBirds(): () => void {
  const layer = document.createElement('div');
  layer.className = 'birds';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  const birds = new Set<Bird>();
  const timers = new Set<number>();
  let spawnTimer: number | undefined;
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  const canSpawn = () =>
    !document.hidden &&
    !document.documentElement.classList.contains('os-screensaver') &&
    [...birds].filter((b) => !b.dead).length < MAX_BIRDS;

  function spawn() {
    const desk = document.querySelector('.desktop')?.getBoundingClientRect();
    if (!desk) return;
    const scale = Math.round(rnd(2, 4)); // bigger = closer = faster
    const w = SPRITE_W * scale;
    const h = SPRITE_H * scale;
    const rightward = Math.random() < 0.5;
    const startX = rightward ? -w - HIT_PAD * 2 : window.innerWidth + HIT_PAD;
    const endX = rightward ? window.innerWidth + HIT_PAD : -w - HIT_PAD * 2;
    const baseY = desk.top + rnd(0.04, 0.5) * desk.height;
    const speed = rnd(55, 85) * (scale / 3); // px per second
    const duration = (Math.abs(endX - startX) / speed) * 1000;

    const el = document.createElement('div');
    el.className = 'bird';
    el.style.padding = `${HIT_PAD}px`;
    const sprite = document.createElement('div');
    sprite.className = 'bird__sprite';
    sprite.style.setProperty('--w', `${w}px`);
    sprite.style.setProperty('--h', `${h}px`);
    sprite.style.setProperty('--sheet', `url("${SHEET}")`);
    sprite.style.animationDuration = `${rnd(0.26, 0.4).toFixed(2)}s`;
    el.appendChild(sprite);
    layer.appendChild(el);

    // a gently wavy path across the screen
    const steps = 6;
    const amp = rnd(8, 28);
    const phase = rnd(0, Math.PI * 2);
    const frames: Keyframe[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = startX + (endX - startX) * t;
      const y = baseY + Math.sin(phase + t * Math.PI * 2) * amp + (t - 0.5) * rnd(-30, 30);
      frames.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` });
    }
    const flight = el.animate(frames, { duration, easing: 'linear', fill: 'forwards' });
    const bird: Bird = { el, sprite, flight, dead: false };
    birds.add(bird);
    flight.onfinish = () => {
      if (bird.dead) return;
      birds.delete(bird);
      el.remove();
    };
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      kill(bird, e.clientX, e.clientY);
    });
  }

  function kill(bird: Bird, hitX: number, hitY: number) {
    if (bird.dead) return;
    bird.dead = true;
    const { el, sprite, flight } = bird;
    const rect = sprite.getBoundingClientRect();
    flight.cancel();

    const x0 = rect.left - HIT_PAD;
    const y0 = rect.top - HIT_PAD;
    el.style.transform = `translate(${x0}px, ${y0}px)`;
    el.classList.add('is-dead');
    sprite.style.setProperty('--dead', `url("${DEAD_IMG}")`);
    playSound('squawk');
    feathers(hitX, hitY);
    pop(hitX, hitY);

    // fall to the bottom of the monitor, spinning, with gravity-like easing
    const os = document.querySelector('.os')?.getBoundingClientRect();
    const floor = (os ? os.bottom : window.innerHeight) - 3;
    const dy = Math.max(0, floor - rect.bottom);
    const drift = rnd(-40, 40);
    const spin = rnd(1.5, 3.5) * 180 * (Math.random() < 0.5 ? -1 : 1);
    const restAngle = Math.round(spin / 180) * 180; // lands belly-up or upright, not on its nose
    const fallMs = 450 + Math.sqrt(dy) * 38;
    const x1 = x0 + drift;
    const y1 = y0 + dy;
    const fall = el.animate(
      [
        { transform: `translate(${x0}px, ${y0}px) rotate(0deg)` },
        { transform: `translate(${x0 + drift * 0.3}px, ${y0 - 14}px) rotate(${spin * 0.15}deg)`, offset: 0.12 },
        { transform: `translate(${x1}px, ${y1}px) rotate(${restAngle}deg)` },
      ],
      { duration: fallMs, easing: 'cubic-bezier(0.5, 0, 0.9, 0.55)', fill: 'forwards' },
    );
    fall.onfinish = () => {
      playSound('thud');
      // little bounce, then lie still
      el.animate(
        [
          { transform: `translate(${x1}px, ${y1}px) rotate(${restAngle}deg)` },
          { transform: `translate(${x1 + drift * 0.1}px, ${y1 - 8}px) rotate(${restAngle + 12}deg)`, offset: 0.4 },
          { transform: `translate(${x1 + drift * 0.15}px, ${y1}px) rotate(${restAngle}deg)` },
        ],
        { duration: 260, easing: 'ease-out', fill: 'forwards' },
      );
      later(() => {
        el.classList.add('is-fading');
        later(() => {
          birds.delete(bird);
          el.remove();
        }, 800);
      }, BODY_LINGER_MS);
    };
  }

  function feathers(x: number, y: number) {
    for (let i = 0; i < 7; i++) {
      const f = document.createElement('div');
      f.className = i % 3 === 0 ? 'bird-feather is-light' : 'bird-feather';
      layer.appendChild(f);
      const dx = rnd(-45, 45);
      const dy = rnd(-35, 25);
      const a = f.animate(
        [
          { transform: `translate(${x}px, ${y}px) rotate(0deg)`, opacity: 1 },
          { transform: `translate(${x + dx}px, ${y + dy}px) rotate(${rnd(-90, 90)}deg)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${x + dx * 1.4}px, ${y + dy + rnd(50, 110)}px) rotate(${rnd(-240, 240)}deg)`, opacity: 0 },
        ],
        { duration: rnd(900, 1500), easing: 'ease-out', fill: 'forwards' },
      );
      a.onfinish = () => f.remove();
    }
  }

  function pop(x: number, y: number) {
    const p = document.createElement('div');
    p.className = 'bird-pop';
    p.textContent = pickWord();
    layer.appendChild(p);
    const a = p.animate(
      [
        { transform: `translate(${x - 20}px, ${y - 24}px) scale(0.6)`, opacity: 0 },
        { transform: `translate(${x - 20}px, ${y - 40}px) scale(1)`, opacity: 1, offset: 0.2 },
        { transform: `translate(${x - 20}px, ${y - 70}px) scale(1)`, opacity: 0 },
      ],
      { duration: 900, easing: 'ease-out', fill: 'forwards' },
    );
    a.onfinish = () => p.remove();
  }

  const schedule = (ms: number) => {
    spawnTimer = window.setTimeout(() => {
      if (canSpawn()) spawn();
      schedule(rnd(SPAWN_MIN_MS, SPAWN_MAX_MS));
    }, ms);
  };
  schedule(FIRST_BIRD_MS);

  return () => {
    window.clearTimeout(spawnTimer);
    timers.forEach((t) => window.clearTimeout(t));
    birds.forEach((b) => b.el.getAnimations().forEach((a) => a.cancel()));
    layer.remove();
  };
}

const WORDS = ['BONK!', 'POW!', 'THWACK!', 'K.O.', 'SQUAWK!'];
const pickWord = () => WORDS[Math.floor(Math.random() * WORDS.length)];
