/**
 * BLOCKFALL: a tiny falling-block puzzle rendered as ASCII text.
 *
 * Built to cost nothing when it isn't on screen:
 *  - one setTimeout chain, and only while the host allows it to run (`setGate`)
 *  - the board is drawn into a single string and written to the DOM only when
 *    it changes (one textContent write, no per-cell elements)
 *  - fixed-size typed arrays, no allocation in the game loop
 *
 * Two modes: 'human' (keyboard) and 'ai' (plays itself, used as a screensaver).
 */

export const W = 10;
export const H = 20;

type Cell = readonly [number, number];
type Mode = 'human' | 'ai';
export type Status = 'ready' | 'playing' | 'paused' | 'over';
export type Action = 'left' | 'right' | 'rotate' | 'down' | 'drop';

interface Piece {
  glyph: string;
  /** Width of the shape's bounding box (2, 3 or 4). */
  size: number;
  rots: Cell[][];
  /** Rotation indexes with distinct shapes (the AI skips duplicates). */
  unique: number[];
}

/* Each shape gets its own glyph so the stack reads well in plain ASCII. */
const SHAPES: { glyph: string; rows: string[] }[] = [
  { glyph: '##', rows: ['....', '####', '....', '....'] },
  { glyph: '@@', rows: ['##', '##'] },
  { glyph: '%%', rows: ['.#.', '###', '...'] },
  { glyph: '$$', rows: ['.##', '##.', '...'] },
  { glyph: '&&', rows: ['##.', '.##', '...'] },
  { glyph: '**', rows: ['#..', '###', '...'] },
  { glyph: '++', rows: ['..#', '###', '...'] },
];

const PIECES: Piece[] = SHAPES.map(({ glyph, rows }) => {
  const n = rows.length;
  let cells: Cell[] = [];
  rows.forEach((r, y) => [...r].forEach((c, x) => c === '#' && cells.push([x, y])));
  const rots: Cell[][] = [];
  const unique: number[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < 4; i++) {
    rots.push(cells);
    const minX = Math.min(...cells.map((c) => c[0]));
    const minY = Math.min(...cells.map((c) => c[1]));
    const key = cells
      .map(([x, y]) => `${x - minX},${y - minY}`)
      .sort()
      .join(' ');
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(i);
    }
    cells = cells.map(([x, y]) => [n - 1 - y, x] as const);
  }
  return { glyph, size: n, rots, unique };
});

const EMPTY = ' .';
const LINE_SCORES = [0, 100, 300, 500, 800];
const AI_TICK_MS = 70;
const AI_RESTART_MS = 2500;
const HI_KEY = 'ayush_os_blockfall_hi';

function loadHi(): number {
  try {
    return Number(localStorage.getItem(HI_KEY)) || 0;
  } catch {
    return 0;
  }
}
function saveHi(v: number) {
  try {
    localStorage.setItem(HI_KEY, String(v));
  } catch {
    /* storage blocked: high score lasts for this visit */
  }
}

const pad = (v: number, n = 6) => String(v).padStart(n, ' ');

export class BlockGame {
  status: Status = 'ready';
  private mode: Mode = 'human';
  private gate = false;
  private timer: number | undefined;

  private grid = new Uint8Array(W * H);
  private scratch = new Uint8Array(W * H);
  private heights = new Int8Array(W);

  private piece = 0;
  private next = 0;
  private rot = 0;
  private x = 0;
  private y = 0;
  private bag: number[] = [];
  private plan: { rot: number; x: number } | null = null;

  private score = 0;
  private lines = 0;
  private hi = loadHi();
  private lastFrame = '';

  constructor(private readonly out: (frame: string) => void) {
    this.next = this.draw7();
    this.render();
  }

  /** Starts a fresh game in the given mode. */
  newGame(mode: Mode) {
    this.mode = mode;
    this.grid.fill(0);
    this.score = 0;
    this.lines = 0;
    this.status = 'playing';
    this.spawn();
    this.schedule();
    this.render();
  }

  /** Back to the "press enter" screen, keeping the current board as a backdrop. */
  standby() {
    this.mode = 'human';
    this.status = 'ready';
    this.schedule();
    this.render();
  }

  /** The host says whether the game may run (visible, app closed, tab active…). */
  setGate(on: boolean) {
    if (this.gate === on) return;
    this.gate = on;
    // A player's game stays paused until they come back and press P / Enter.
    if (!on && this.mode === 'human' && this.status === 'playing') this.status = 'paused';
    this.schedule();
    this.render();
  }

  togglePause() {
    if (this.mode !== 'human') return;
    if (this.status === 'playing') this.status = 'paused';
    else if (this.status === 'paused') this.status = 'playing';
    this.schedule();
    this.render();
  }

  input(a: Action) {
    if (this.mode !== 'human' || this.status !== 'playing' || !this.gate) return;
    const cells = PIECES[this.piece].rots[this.rot];
    switch (a) {
      case 'left':
        if (this.fits(cells, this.x - 1, this.y)) this.x--;
        break;
      case 'right':
        if (this.fits(cells, this.x + 1, this.y)) this.x++;
        break;
      case 'rotate':
        this.rotate();
        break;
      case 'down':
        if (this.fits(cells, this.x, this.y + 1)) {
          this.y++;
          this.score += 1;
        } else this.lock();
        this.schedule(); // a manual drop restarts the gravity timer
        break;
      case 'drop': {
        let d = 0;
        while (this.fits(cells, this.x, this.y + 1)) {
          this.y++;
          d++;
        }
        this.score += d * 2;
        this.lock();
        this.schedule();
        break;
      }
    }
    this.render();
  }

  destroy() {
    window.clearTimeout(this.timer);
    this.gate = false;
  }

  /* ------------------------------------------------------------------ */

  private get level() {
    return Math.floor(this.lines / 10) + 1;
  }

  private gravityMs() {
    return Math.max(90, 650 - (this.level - 1) * 55);
  }

  private schedule() {
    window.clearTimeout(this.timer);
    this.timer = undefined;
    if (!this.gate) return;
    if (this.status === 'over' && this.mode === 'ai') {
      this.timer = window.setTimeout(() => this.newGame('ai'), AI_RESTART_MS);
      return;
    }
    if (this.status !== 'playing') return;
    const delay = this.mode === 'ai' ? AI_TICK_MS : this.gravityMs();
    this.timer = window.setTimeout(() => this.tick(), delay);
  }

  private tick() {
    if (this.mode === 'ai') this.aiStep();
    else {
      const cells = PIECES[this.piece].rots[this.rot];
      if (this.fits(cells, this.x, this.y + 1)) this.y++;
      else this.lock();
    }
    this.render();
    this.schedule();
  }

  private draw7(): number {
    if (!this.bag.length) {
      this.bag = [0, 1, 2, 3, 4, 5, 6];
      for (let i = 6; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
    }
    return this.bag.pop()!;
  }

  private spawnY(cells: Cell[]) {
    return -Math.min(...cells.map((c) => c[1]));
  }

  private spawn() {
    this.piece = this.next;
    this.next = this.draw7();
    this.rot = 0;
    const p = PIECES[this.piece];
    const cells = p.rots[0];
    this.x = Math.floor((W - p.size) / 2);
    this.y = this.spawnY(cells);
    if (!this.fits(cells, this.x, this.y)) {
      this.gameOver();
      return;
    }
    this.plan = this.mode === 'ai' ? this.findBest() : null;
  }

  private gameOver() {
    this.status = 'over';
    if (this.mode === 'human' && this.score > this.hi) {
      this.hi = this.score;
      saveHi(this.hi);
    }
  }

  private fits(cells: Cell[], px: number, py: number, grid = this.grid) {
    for (const [cx, cy] of cells) {
      const x = px + cx;
      const y = py + cy;
      if (x < 0 || x >= W || y >= H) return false;
      if (y >= 0 && grid[y * W + x]) return false;
    }
    return true;
  }

  private rotate(): boolean {
    const p = PIECES[this.piece];
    const r = (this.rot + 1) % 4;
    // simple wall kicks: try in place, then nudge sideways / up
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1]] as const) {
      if (this.fits(p.rots[r], this.x + dx, this.y + dy)) {
        this.rot = r;
        this.x += dx;
        this.y += dy;
        return true;
      }
    }
    return false;
  }

  private lock() {
    const p = PIECES[this.piece];
    for (const [cx, cy] of p.rots[this.rot]) {
      const y = this.y + cy;
      if (y < 0) {
        this.gameOver();
        return;
      }
      this.grid[y * W + this.x + cx] = this.piece + 1;
    }
    const cleared = clearLines(this.grid);
    if (cleared) {
      this.score += LINE_SCORES[cleared] * this.level;
      this.lines += cleared;
    }
    this.spawn();
  }

  /* ---------------- AI: score every placement, then walk the piece there ---------------- */

  private aiStep() {
    const plan = this.plan;
    const cells = PIECES[this.piece].rots[this.rot];
    if (plan && this.rot !== plan.rot) {
      if (!this.rotate()) plan.rot = this.rot;
    } else if (plan && this.x < plan.x) {
      if (this.fits(cells, this.x + 1, this.y)) this.x++;
      else plan.x = this.x;
    } else if (plan && this.x > plan.x) {
      if (this.fits(cells, this.x - 1, this.y)) this.x--;
      else plan.x = this.x;
    } else if (this.fits(cells, this.x, this.y + 1)) {
      this.y++;
    } else {
      this.lock();
    }
  }

  private findBest(): { rot: number; x: number } | null {
    const p = PIECES[this.piece];
    let best: { rot: number; x: number } | null = null;
    let bestScore = -Infinity;
    for (const r of p.unique) {
      const cells = p.rots[r];
      const minX = -Math.min(...cells.map((c) => c[0]));
      const maxX = W - 1 - Math.max(...cells.map((c) => c[0]));
      for (let px = minX; px <= maxX; px++) {
        let py = this.spawnY(cells);
        if (!this.fits(cells, px, py)) continue;
        while (this.fits(cells, px, py + 1)) py++;
        this.scratch.set(this.grid);
        let above = false;
        for (const [cx, cy] of cells) {
          if (py + cy < 0) above = true;
          else this.scratch[(py + cy) * W + px + cx] = 1;
        }
        if (above) continue;
        const s = this.evaluate(this.scratch);
        if (s > bestScore) {
          bestScore = s;
          best = { rot: r, x: px };
        }
      }
    }
    return best;
  }

  /** Classic weighted heuristic: lines good; height, holes and bumpiness bad. */
  private evaluate(g: Uint8Array): number {
    const cleared = clearLines(g);
    let agg = 0;
    let holes = 0;
    let bump = 0;
    for (let x = 0; x < W; x++) {
      let h = 0;
      for (let y = 0; y < H; y++) {
        if (g[y * W + x]) {
          if (!h) h = H - y;
        } else if (h) holes++;
      }
      this.heights[x] = h;
      agg += h;
      if (x) bump += Math.abs(h - this.heights[x - 1]);
    }
    return -0.51 * agg + 0.76 * cleared - 0.36 * holes - 0.18 * bump;
  }

  /* ---------------- rendering ---------------- */

  private message(): string | null {
    if (this.status === 'ready') return 'PRESS ENTER';
    if (this.status === 'over') return this.mode === 'ai' ? 'GAME OVER' : 'GAME OVER - ENTER';
    if (this.status === 'paused') return 'PAUSED - P';
    if (!this.gate && this.mode === 'human') return 'PAUSED';
    return null;
  }

  private render() {
    const p = PIECES[this.piece];
    const active = this.status === 'playing' || this.status === 'paused';
    const cells = p.rots[this.rot];

    // ghost (where a human's piece will land)
    let ghostY = this.y;
    const showGhost = active && this.mode === 'human';
    if (showGhost) while (this.fits(cells, this.x, ghostY + 1)) ghostY++;

    const rows: string[] = [];
    for (let y = 0; y < H; y++) {
      let row = '';
      for (let x = 0; x < W; x++) {
        let ch = this.grid[y * W + x] ? PIECES[this.grid[y * W + x] - 1].glyph : EMPTY;
        if (active) {
          for (const [cx, cy] of cells) {
            if (this.x + cx === x && this.y + cy === y) ch = p.glyph;
            else if (showGhost && ch === EMPTY && this.x + cx === x && ghostY + cy === y) ch = '::';
          }
        }
        row += ch;
      }
      rows.push(row);
    }

    const msg = this.message();
    if (msg) {
      const mid = Math.floor(H / 2);
      const inner = ` ${msg} `;
      const left = Math.max(0, Math.floor((W * 2 - inner.length) / 2));
      const bar = ' '.repeat(W * 2);
      rows[mid - 1] = bar;
      rows[mid] = (' '.repeat(left) + inner).padEnd(W * 2).slice(0, W * 2);
      rows[mid + 1] = bar;
    }

    // next-piece preview, 4 cells wide x 2 tall
    const np = PIECES[this.next].rots[0];
    const nMinY = Math.min(...np.map((c) => c[1]));
    const preview = [0, 1].map((r) => {
      let s = '';
      for (let c = 0; c < 4; c++) s += np.some(([cx, cy]) => cx === c && cy - nMinY === r) ? PIECES[this.next].glyph : '  ';
      return s;
    });

    const human = this.mode === 'human';
    const side = [
      'BLOCKFALL.EXE',
      '',
      'NEXT',
      '+--------+',
      `|${preview[0]}|`,
      `|${preview[1]}|`,
      '+--------+',
      '',
      `SCORE ${pad(this.score)}`,
      `LINES ${pad(this.lines)}`,
      `LEVEL ${pad(this.level)}`,
      `HI    ${pad(this.hi)}`,
      '',
      human ? 'MODE  PLAYER' : 'MODE  DEMO',
      '',
      ...(human
        ? ['<- ->  MOVE', 'UP     ROTATE', 'DOWN   SOFT DROP', 'SPACE  HARD DROP', 'P      PAUSE']
        : ['ANY KEY OR', 'MOUSE MOVE', 'TO WAKE UP']),
    ];

    const border = `+${'-'.repeat(W * 2)}+`;
    const lines = [border, ...rows.map((r) => `|${r}|`), border].map((l, i) => (side[i - 1] ? `${l}   ${side[i - 1]}` : l));
    const frame = lines.join('\n');
    if (frame !== this.lastFrame) {
      this.lastFrame = frame;
      this.out(frame);
    }
  }
}

/** Removes full rows in place and returns how many were cleared. */
function clearLines(g: Uint8Array): number {
  let cleared = 0;
  for (let y = H - 1; y >= 0; y--) {
    let full = true;
    for (let x = 0; x < W; x++) {
      if (!g[y * W + x]) {
        full = false;
        break;
      }
    }
    if (full) {
      cleared++;
      g.copyWithin(W, 0, y * W);
      g.fill(0, 0, W);
      y++; // re-check the row that just moved down
    }
  }
  return cleared;
}
