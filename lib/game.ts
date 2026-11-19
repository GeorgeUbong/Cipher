
export type Op = "+" | "−" | "×" | "÷";

export type Tile = {
  id: number;
  a: number;
  b: number;
  op: Op;
  value: number;
  key: string;
  text: string;
  hue: number; // 0-3, used to colour the tile
};

type Draft = Omit<Tile, "id" | "hue">;

type Band = {
  from: number;
  to: number;
  ops: Op[];
  target: [number, number];
  time: number; // seconds at the first level of the band
  step: number; // change in seconds per level
};

/* ============ CONFIG: edit these to tune the game ============ */

export const CFG = {
  maxLevel: 20,
  startHearts: 10,
  heartBonusEvery: 5,
  hintsPerLevel: 2,
  hintPenalty: 5,
  mercyAfterFails: 2,
  mercyBonus: 0.15,
  tiles: 20,
  combos: 5,
  minTime: 45,
  nearMissFromLevel: 6,
};

// Each band covers levels from..to: allowed operations, target range, timer.
const BANDS: Band[] = [
  { from: 1, to: 5, ops: ["+", "−"], target: [10, 50], time: 90, step: -2 },
  { from: 6, to: 10, ops: ["+", "−", "×"], target: [20, 100], time: 80, step: -1 },
  { from: 11, to: 20, ops: ["+", "−", "×", "÷"], target: [50, 300], time: 70, step: -1 },
];

// How each operation builds a tile that equals value v. Return null if impossible.
const BUILD: Record<Op, (v: number) => { a: number; b: number } | null> = {
  "+": (v) => {
    if (v < 2) return null;
    const a = rnd(1, v - 1);
    return { a, b: v - a };
  },
  "−": (v) => {
    const b = rnd(1, Math.max(3, Math.round(v * 0.8)));
    return { a: v + b, b };
  },
  "×": (v) => {
    const d = divisors(v).filter((x) => x > 1 && x < v);
    if (!d.length) return null;
    const a = pick(d);
    return { a, b: v / a };
  },
  "÷": (v) => {
    const k = rnd(2, Math.max(2, Math.min(9, Math.floor(999 / v))));
    return { a: v * k, b: k };
  },
};

const CALC: Record<Op, (a: number, b: number) => number> = {
  "+": (a, b) => a + b,
  "−": (a, b) => a - b,
  "×": (a, b) => a * b,
  "÷": (a, b) => a / b,
};

/* =============================================================== */

function rnd(a: number, b: number): number {
  return a + Math.floor(Math.random() * (b - a + 1));
}

function pick<T>(arr: T[]): T {
  return arr[rnd(0, arr.length - 1)];
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rnd(0, i);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function divisors(n: number): number[] {
  const d: number[] = [];
  for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i);
  return d;
}

function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

function band(level: number): Band {
  return BANDS.find((b) => level >= b.from && level <= b.to) ?? BANDS[BANDS.length - 1];
}

export function timeFor(level: number): number {
  const b = band(level);
  return Math.max(CFG.minTime, b.time + b.step * (level - b.from));
}

export function isCombo(tile: Tile, target: number): boolean {
  return CALC[tile.op](tile.a, tile.b) === target;
}

function makeTile(op: Op, v: number): Draft | null {
  const p = BUILD[op](v);
  if (!p) return null;
  const value = CALC[op](p.a, p.b);
  if (value !== v || p.a <= 0 || p.b <= 0) return null;
  const key =
    op === "+" || op === "×"
      ? `${op}${Math.min(p.a, p.b)}|${Math.max(p.a, p.b)}`
      : `${op}${p.a}|${p.b}`;
  return { a: p.a, b: p.b, op, value, key, text: `${p.a} ${op} ${p.b}` };
}

// Primes have no × tiles, so skip them on levels that use ×.
export function pickTarget(level: number): number {
  const b = band(level);
  const needsMul = b.ops.includes("×");
  let t = rnd(b.target[0], b.target[1]);
  for (let n = 0; n < 500 && needsMul && isPrime(t); n++) {
    t = rnd(b.target[0], b.target[1]);
  }
  return t;
}

// Returns 20 tiles with exactly 5 that equal the target, or null if it fails.
export function buildBoard(level: number, target: number): Tile[] | null {
  const b = band(level);

  for (let attempt = 0; attempt < 30; attempt++) {
    const keys = new Set<string>();
    const drafts: Draft[] = [];

    // 5 real combos
    let ops: Op[] = b.ops;
    for (let tries = 0; drafts.length < CFG.combos && tries < 400; tries++) {
      if (tries > 300) ops = ["+", "−"];
      const t = makeTile(pick(ops), target);
      if (t && !keys.has(t.key)) {
        keys.add(t.key);
        drafts.push(t);
      }
    }

    // decoys; from the near-miss level on, half sit 1 or 2 away from the target
    const want = CFG.tiles - CFG.combos;
    const spread = Math.max(6, Math.round(target * 0.5));
    let decoys = 0;
    for (let tries = 0; decoys < want && tries < 1500; tries++) {
      const near = level >= CFG.nearMissFromLevel && decoys < Math.floor(want / 2);
      const v = near
        ? target + pick([-2, -1, 1, 2])
        : rnd(Math.max(2, target - spread), target + spread);
      if (v === target || v < 2) continue;
      const d = makeTile(pick(b.ops), v);
      if (d && !keys.has(d.key)) {
        keys.add(d.key);
        drafts.push(d);
        decoys++;
      }
    }

    const hits = drafts.filter((t) => CALC[t.op](t.a, t.b) === target).length;
    if (drafts.length === CFG.tiles && hits === CFG.combos) {
      return shuffle(drafts).map((t, i) => ({ ...t, id: i, hue: i % 4 }));
    }
  }
  return null;
}