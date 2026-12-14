// Deterministic maths for code-built shots. Everything here is a pure function: same input, same output,
// on any machine, in any frame order. Shots must use these instead of Math.random / clocks
// (scripts/mograph.mjs check BLOCKs those).

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, x) => (b === a ? 0 : (x - a) / (b - a));
/** Progress 0..1 of time t through the window [a, b], clamped. */
export const segment = (t, a, b) => clamp(invLerp(a, b, t));
export const remap = (x, a, b, c, d) => lerp(c, d, invLerp(a, b, x));
export const smoothstep = (a, b, x) => { const t = segment(x, a, b); return t * t * (3 - 2 * t); };
export const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------- hashing and seeded random ----------
/** 32-bit integer hash of any number of integers/floats (stable across machines). */
export function hash(...xs) {
  let h = 0x811c9dc5;
  for (const x of xs) {
    let v = Math.floor(x * 1000003) | 0;
    for (let i = 0; i < 4; i++) { h ^= v & 0xff; h = Math.imul(h, 0x01000193); v >>>= 8; }
  }
  h ^= h >>> 16; h = Math.imul(h, 0x7feb352d); h ^= h >>> 15; h = Math.imul(h, 0x846ca68b); h ^= h >>> 16;
  return h >>> 0;
}
/** Hash to a float in [0, 1). */
export const hash01 = (...xs) => hash(...xs) / 4294967296;

/** Seeded generator (mulberry32). Call it in a fixed order at setup time, never per frame in varying order. */
export function rng(seed) {
  let a = hash(seed) || 1;
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (lo, hi) => lo + (hi - lo) * next();
  next.int = (lo, hi) => Math.floor(lo + (hi + 1 - lo) * next());
  next.sign = () => (next() < 0.5 ? -1 : 1);
  next.pick = (arr) => arr[Math.floor(next() * arr.length)];
  next.shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  return next;
}

// ---------- easing ----------
export const linear = (t) => t;
export const cubicIn = (t) => t * t * t;
export const cubicOut = (t) => 1 - Math.pow(1 - t, 3);
export const cubicInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const quintInOut = (t) => (t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2);
export const sineInOut = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

/** CSS-style cubic-bezier(x1, y1, x2, y2) easing, solved by Newton + bisection. */
export function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) { const e = sx(t) - x; const d = dx(t); if (Math.abs(e) < 1e-7) return sy(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
    let lo = 0, hi = 1; t = x;
    for (let i = 0; i < 40; i++) { const v = sx(t); if (Math.abs(v - x) < 1e-7) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return sy(t);
  };
}
/** The BFS motion-language curves (clients/BFS/BRAND.md section 6). */
export const BFS_EASE = {
  reveal: cubicInOut,
  drop: bezier(0.22, 0.7, 0.25, 1),
  glide: bezier(0.45, 0, 0.2, 1),
  drive: bezier(0.3, 0.55, 0.2, 1),
};

// ---------- curves ----------
export function bezier3(p0, p1, p2, p3, u) {
  const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1], a * p0[2] + b * p1[2] + c * p2[2] + d * p3[2]];
}

// ---------- noise ----------
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const grad = (ix, iy, iz, seed) => hash01(ix, iy, iz, seed) * 2 - 1;
/** Smooth 3D value noise in [-1, 1]. */
export function noise3(x, y, z, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz, u = fade(fx), v = fade(fy), w = fade(fz);
  const c = (dx, dy, dz) => grad(ix + dx, iy + dy, iz + dz, seed);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
/** Fractal noise (octaves of noise3), roughly in [-1, 1]. */
export function fbm3(x, y, z, { octaves = 3, seed = 0 } = {}) {
  let s = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < octaves; i++) { s += a * noise3(x * f, y * f, z * f, seed + i * 17); n += a; a *= 0.5; f *= 2; }
  return s / n;
}
/** A smooth 3D drift vector field (three decorrelated noise channels). */
export const drift3 = (x, y, z, seed = 0) => [noise3(x, y, z, seed + 101), noise3(x, y, z, seed + 202), noise3(x, y, z, seed + 303)];
