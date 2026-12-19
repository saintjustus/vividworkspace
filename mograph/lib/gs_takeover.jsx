// BFSNE27GS Bumper 1 (Takeover) V2 kit, round 3 (Agent B, 18 Dec 2026). Shared by S31-S34 (Bumper 1 V2-V5).
// Ian's notes on round 2 S21 (18 Dec): lines and movement cross each other instead of all stopping in the middle; no
// grey before the Graphite swipe (the grey zoom panels at about 1-2 s are gone); after the green squares, more
// colours do the same thing so the screen is never a whole green field.
//
//   CrossStreaks  lines + their rectangles shoot all the way across the canvas both ways, plus vertical streaks
//   CrossBands    colour lanes from alternate sides run past the middle and interlock (comb), then full-width sweeps;
//                 optional exit (bands carry on off the far side) for shots that cut to something behind them
//   Zoom2         the camera zooms through frames, panels and nodes (no Graphite, spread over the whole canvas)
//   CrossSwipe    Graphite swipe: top half from the left, bottom half from the right, crossing; lines + bars both ways
//   MosaicSquares green squares take over from the outer edges; Builder Blue / Accent, Digital Blue, then Limestone /
//                 Navy / a touch of Red squares follow in the same way over part of the cells; it breaks centre-out
//   HoldBack / HoldFront  the hold: navy field, panels on 1 + 5, full-width rails whose bars cross behind the card,
//                 the name on 2 + 4 and the centre card (periodic in LOOP from INTRO)
//
// Everything is a pure function of t (mograph/README.md).
import React, { useMemo } from "react";
import { GS, per, env, CentreCard, NameLockup, RoundOutline, rgba, C, abs } from "./gs.jsx";
import { rng, clamp, lerp, segment, hash01, BFS_EASE, cubicOut, cubicIn } from "./math.js";

export const INTRO = 7, LOOP = 9, W = GS.W, H = GS.H, HALF = W / 2, FPS = 30;
export const per9 = (t, k = 1, ph = 0) => per(t - INTRO, LOOP, k, ph);
export const fast = (t, a, b) => cubicOut(segment(t, a, b));
/** x of a box measured from the left edge (dir +1) or from the right edge (dir -1). */
export const xd = (x, w, dir) => (dir > 0 ? x : W - x - w);
const frac = (x) => ((x % 1) + 1) % 1;

/** Impact punch: a short decaying bump at each hit time (scale about the centre). */
export function punchAt(t, hits, amt = 0.022) {
  const hit = (h) => (t >= h ? Math.exp(-(t - h) * 9) * Math.sin(Math.min(1, (t - h) * 12) * Math.PI) : 0);
  return 1 + amt * hits.reduce((a, h) => a + hit(h), 0);
}

// ---------------------------------------------------------------- 1. crossing streaks
const STREAK_COLS = [C.digital_blue, C.digital_blue, C.digital_blue, C.limestone_white, C.accent_blue, C.safety_green];
function useCrossStreaks(seed, n, t0, spread) {
  return useMemo(() => {
    const r = rng(seed), hor = [], vert = [];
    for (let i = 0; i < n; i++) {
      hor.push({ dir: i % 2 ? -1 : 1, y: 30 + r() * 1860, h: r() < 0.72 ? 6 + r() * 6 : 22 + r() * 18, len: 700 + r() * 2600,
        col: STREAK_COLS[Math.floor(r() * STREAK_COLS.length)], t0: t0 + r() * spread, dur: 0.85 + r() * 0.6, bar: r() < 0.45 });
    }
    for (let i = 0; i < 24; i++) {
      vert.push({ dir: i % 2 ? -1 : 1, x: 120 + r() * (W - 240), w: r() < 0.7 ? 6 + r() * 4 : 18 + r() * 10, len: 500 + r() * 900,
        col: STREAK_COLS[Math.floor(r() * STREAK_COLS.length)], t0: t0 + 0.15 + r() * spread, dur: 0.38 + r() * 0.25 });
    }
    return { hor, vert };
  }, [seed, n, t0, spread]);
}
export function CrossStreaks({ t, seed, n = 70, t0 = 0, spread = 1.15 }) {
  const { hor, vert } = useCrossStreaks(seed, n, t0, spread);
  const els = [];
  hor.forEach((s, i) => {
    if (t < s.t0 || t > s.t0 + s.dur) return;
    const head = (tt) => { const u = segment(tt, s.t0, s.t0 + s.dur); return lerp(-300, W + s.len + 900, 0.25 * u + 0.75 * cubicOut(u)); };
    const hx = head(t), v = hx - head(t - 1 / FPS), len = s.len + Math.abs(v) * 1.6;
    els.push(<div key={`h${i}`} style={abs({ left: xd(hx - len, len, s.dir), top: s.y, width: len, height: s.h, background: s.col })} />);
    if (s.bar) els.push(<div key={`b${i}`} style={abs({ left: xd(hx - 260, 260, s.dir), top: s.y - 14 + s.h / 2, width: 260, height: 28, background: s.col === C.limestone_white ? C.safety_green : C.limestone_white, borderRadius: 6 })} />);
  });
  vert.forEach((s, i) => {
    if (t < s.t0 || t > s.t0 + s.dur) return;
    const hy = lerp(-200, H + s.len + 200, fast(t, s.t0, s.t0 + s.dur));
    els.push(<div key={`v${i}`} style={abs({ left: s.x, top: s.dir > 0 ? hy - s.len : H - hy, width: s.w, height: s.len, background: s.col })} />);
  });
  return els;
}

// ---------------------------------------------------------------- 2. crossing / interlocking colour bands
// Wave A: six lanes from alternate sides run past the middle (to 68% of the canvas) and interlock.
// Wave B: four lanes on a different split sweep the full width, alternating sides, plus thin accent lines.
// Wave C: navy, top half from the left and bottom half from the right, full width (clears for the zoom).
export const BANDS2 = [
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ y: i * 320, h: 320, dir: i % 2 ? -1 : 1, c: i % 2 ? C.builder_blue : C.accent_blue, t0: 0.32 + i * 0.045, d: 0.5, reach: 0.68, ol: true })),
  { y: 620, h: 90, dir: 1, c: C.digital_blue, t0: 0.72, d: 0.5, reach: 1 },
  { y: 1400, h: 120, dir: -1, c: C.safety_green, t0: 0.8, d: 0.5, reach: 1 },
  ...[0, 1, 2, 3].map((i) => ({ y: i * 480, h: 480, dir: i % 2 ? 1 : -1, c: [C.builder_blue, C.accent_blue, C.accent_blue, C.builder_blue][i], t0: 0.92 + i * 0.07, d: 0.55, reach: 1, ol: true })),
  { y: 300, h: 60, dir: 1, c: C.limestone_white, t0: 1.25, d: 0.45, reach: 1 },
  { y: 1640, h: 70, dir: -1, c: C.builder_red, t0: 1.32, d: 0.45, reach: 1 },
  { y: 1080, h: 44, dir: 1, c: C.digital_blue, t0: 1.38, d: 0.4, reach: 1 },
];
const WAVE_C = [
  { y: 0, h: 960, dir: 1, c: C.dark_navy, t0: 1.55, d: 0.5, reach: 1 },
  { y: 960, h: 960, dir: -1, c: C.dark_navy, t0: 1.6, d: 0.5, reach: 1 },
];
/** exit: if set, every band carries on off its far side from exit (+ a small stagger) instead of a navy wave. */
export function CrossBands({ t, exit = null }) {
  const list = exit == null ? [...BANDS2, ...WAVE_C] : BANDS2;
  return list.map((b, i) => {
    if (t < b.t0) return null;
    const head = W * b.reach * BFS_EASE.drop(segment(t, b.t0, b.t0 + b.d));
    const tail = exit == null ? 0 : W * 1.02 * cubicIn(segment(t, exit + i * 0.012, exit + 0.42 + i * 0.012));
    const w = Math.max(0, head - tail);
    if (w <= 0) return null;
    const left = xd(tail, w, b.dir), edge = b.dir > 0 ? tail + w : W - tail - w;
    return (
      <React.Fragment key={i}>
        <div style={abs({ left, top: b.y, width: w, height: b.h, background: b.c })} />
        {b.ol && w > 200 && <RoundOutline x={left + 40} y={b.y + 36} w={w - 80} h={b.h - 72} r={26} color={rgba(C.digital_blue, 0.85)} width={8} />}
        {b.ol && <div style={abs({ left: edge - 9, top: b.y + b.h / 2 - 70, width: 18, height: 140, background: C.digital_blue, borderRadius: 5 })} />}
      </React.Fragment>
    );
  });
}

// ---------------------------------------------------------------- 3. zoom-through (no Graphite)
function useZoomItems(seed) {
  return useMemo(() => {
    const r = rng(seed), out = [];
    const cols = [C.accent_blue, C.builder_blue, C.builder_blue, C.digital_blue];
    for (let i = 0; i < 26; i++) {
      const kind = r(), w = 900 + r() * 2600, h = w * (0.35 + r() * 0.35);
      out.push({ x: 300 + r() * (W - 600), y: 200 + r() * 1500, w, h, z: -2600 + r() * 4200,
        kind: kind < 0.45 ? "outline" : kind < 0.75 ? "panel" : "node", col: cols[Math.floor(r() * cols.length)] });
    }
    return out.sort((a, b) => a.z - b.z);
  }, [seed]);
}
const ZD = 3200;
export function Zoom2({ t, seed, a0 = 1.45, a1 = 1.85, z0 = 1.7, z1 = 3.05, end = 3.1 }) {
  const items = useZoomItems(seed);
  if (t < a0 || t > end) return null;
  const a = env(t, a0, a1), cz = 3600 * cubicIn(segment(t, z0, z1));
  return items.map((it, i) => {
    const dz = ZD - cz - it.z;
    if (dz < 180) return null;
    const f = ZD / dz, sx = HALF + (it.x - HALF) * f, sy = H / 2 + (it.y - H / 2) * f;
    const w = it.kind === "node" ? 90 * f : it.w * f, h = it.kind === "node" ? 90 * f : it.h * f;
    const o = a * clamp((dz - 180) / 500);
    if (it.kind === "outline") return <RoundOutline key={i} x={sx - w / 2} y={sy - h / 2} w={w} h={h} r={26 * f} color={C.digital_blue} width={Math.max(4, 8 * f)} opacity={o} />;
    return <div key={i} style={abs({ left: sx - w / 2, top: sy - h / 2, width: w, height: h, background: it.kind === "node" ? C.safety_green : it.col, borderRadius: it.kind === "node" ? 8 * f : 26 * f, opacity: o })} />;
  });
}

// ---------------------------------------------------------------- 4. crossing Graphite swipe
export const SW_A = 2.7, SW_B = 3.45;
function useSwipeLines(seed) {
  return useMemo(() => {
    const r = rng(seed), out = [];
    for (let i = 0; i < 12; i++) out.push({ dir: i % 2 ? -1 : 1, y: 110 + i * 150 + r() * 50, w: r() < 0.3 ? 10 : 5, col: r() < 0.5 ? C.digital_blue : rgba(C.limestone_white, 0.7),
      bars: 1 + Math.floor(r() * 3), lead: 300 + r() * 2400, sp: 0.75 + r() * 0.5, bc: [C.safety_green, C.limestone_white, C.digital_blue][Math.floor(r() * 3)] });
    return out;
  }, [seed]);
}
export function CrossSwipe({ t, seed, end = 4.12, children }) {
  const L = useSwipeLines(seed);
  if (t < SW_A || t > end) return null;
  const k = BFS_EASE.drop(segment(t, SW_A, SW_B)), w = W * k;
  return (
    <>
      <div style={abs({ left: 0, top: 0, width: w, height: H / 2, background: C.graphite })} />
      <div style={abs({ left: W - w, top: H / 2, width: w, height: H / 2, background: C.graphite })} />
      {k < 1 && <div style={abs({ left: w - 9, top: 0, width: 18, height: H / 2, background: C.digital_blue })} />}
      {k < 1 && <div style={abs({ left: W - w - 9, top: H / 2, width: 18, height: H / 2, background: C.digital_blue })} />}
      {children}
      {L.map((l, i) => {
        const reach = Math.min(W, w + l.lead * (1 - k) + l.lead * 0.4);
        const bars = [];
        for (let j = 0; j < l.bars; j++) {
          const u = clamp(segment(t, SW_A + j * 0.13, SW_A + j * 0.13 + 0.9 / l.sp));
          const bx = lerp(-400, W + 100, 0.3 * u + 0.7 * cubicOut(u));
          if (u > 0 && u < 1) bars.push(<div key={j} style={abs({ left: xd(bx, 340, l.dir), top: l.y - 16, width: 340, height: 32, background: l.bc, borderRadius: 6 })} />);
        }
        return (
          <React.Fragment key={i}>
            <div style={abs({ left: xd(0, reach, l.dir), top: l.y - l.w / 2, width: reach, height: l.w, background: l.col })} />
            {bars}
          </React.Fragment>
        );
      })}
    </>
  );
}

// ---------------------------------------------------------------- 5. multi-colour square takeover
const PITCH = 240;
const LAYERS = [
  { p: 1, cols: [C.safety_green], lag: 0 },
  { p: 0.55, cols: [C.builder_blue, C.accent_blue], lag: 0.05 },
  { p: 0.38, cols: [C.digital_blue, C.builder_blue, C.accent_blue], lag: 0.1 },
  { p: 0.18, cols: [C.dark_navy, C.dark_navy, C.limestone_white, C.builder_red], lag: 0.15 },
];
function useCells(on0, off0) {
  return useMemo(() => {
    const cols = Math.ceil(W / PITCH), rows = Math.ceil(H / PITCH), out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * PITCH + PITCH / 2, y = r * PITCH + PITCH / 2, u = Math.abs(x - HALF) / HALF;
      const off = off0 + u * 0.55 + hash01(r, c, 2) * 0.12;
      const lay = [];
      LAYERS.forEach((L, k) => {
        if (k > 0 && hash01(r, c, 10 + k) > L.p) return;
        lay.push({ col: L.cols[Math.floor(hash01(r, c, 20 + k) * L.cols.length)], on: on0 + (1 - u) * 0.35 + hash01(r, c, 1) * 0.1 + L.lag + (k ? hash01(r, c, 30 + k) * 0.08 : 0) });
      });
      out.push({ x, y, off, lay });
    }
    return out;
  }, [on0, off0]);
}
export function MosaicSquares({ t, on0 = 3.22, off0 = 4.15 }) {
  const cells = useCells(on0, off0);
  if (t < on0 || t > off0 + 0.9) return null;
  const els = [];
  cells.forEach((q, i) => {
    const shrink = cubicIn(segment(t, q.off, q.off + 0.28));
    q.lay.forEach((L, k) => {
      const grow = BFS_EASE.drop(segment(t, L.on, L.on + 0.32));
      const s = (PITCH + 6) * Math.min(1, grow * 1.08) * (1 - shrink);
      if (s < 1) return;
      els.push(<div key={`${i}_${k}`} style={abs({ left: q.x - s / 2, top: q.y - s / 2, width: s, height: s, background: L.col, borderRadius: Math.min(18, s * 0.12) })} />);
    });
  });
  return els;
}

// ---------------------------------------------------------------- 6. the hold
export function HoldBack() {
  return (
    <>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: C.dark_navy })} />
      <div style={abs({ left: W / 2 - 9000, top: H / 2 - 2600, width: 18000, height: 5200, opacity: 0.6, background: `radial-gradient(closest-side, ${rgba(C.builder_blue, 0.95)}, ${rgba(C.builder_blue, 0)})` })} />
    </>
  );
}
const RAILS = [{ y: 330, dir: 1 }, { y: 1590, dir: -1 }];
/** Rails run the full width; the top rail's bars go left to right, the bottom's right to left, crossing behind the card. */
export function Rails({ t, reveal0 = 4.2, live }) {
  const th = t - INTRO;
  return RAILS.map((rl, i) => {
    const p = BFS_EASE.glide(segment(t, reveal0 + i * 0.1, reveal0 + 0.9 + i * 0.1)), len = W * p;
    const bars = [0, 1 / 3, 2 / 3].map((o, j) => {
      const u = frac((th / LOOP) * 2 + o + i * 0.17);
      return <div key={j} style={abs({ left: xd(lerp(-300, W, u), 300, rl.dir), top: rl.y - 14, width: 300, height: 28, background: j === 1 ? C.safety_green : C.limestone_white, opacity: live * p, borderRadius: 6 })} />;
    });
    return (
      <React.Fragment key={i}>
        <div style={abs({ left: xd(0, len, rl.dir), top: rl.y - 4, width: len, height: 8, background: C.digital_blue })} />
        {bars}
      </React.Fragment>
    );
  });
}
/**
 * The hold's foreground. panels: the S21 panels on 1 + 5 (graphite, accent, builder blue). under: drawn first (behind
 * rails and panels). over: drawn after the panels, before the names and the card. reveal0: when the hold reveal starts.
 */
export function HoldFront({ t, look, logo, panels = true, under = null, over = null, reveal0 = 4.15 }) {
  const th = t - INTRO, live = env(t, 5.4, INTRO);
  const settle = (d) => (1 - BFS_EASE.drop(segment(t, reveal0, reveal0 + 1.15))) * d;
  const panel = (side, x, y, w, h, c, ph, ol) => {
    const dx = live * 30 * per9(t, 1, ph), dy = live * 18 * per9(t, 1, ph + 0.25);
    const X = xd(x, w, -side) + side * -1 * settle(500) + side * -dx;
    return (
      <>
        {ol && <RoundOutline x={X + side * -44} y={y + 44 + dy} w={w} h={h} r={28} color={C.digital_blue} width={8} />}
        <div style={abs({ left: X, top: y + dy, width: w, height: h, background: c, borderRadius: 28 })} />
      </>
    );
  };
  return (
    <>
      {under}
      <Rails t={t} reveal0={reveal0 + 0.05} live={Math.max(live, 0.999 * env(t, reveal0, reveal0 + 0.6))} />
      {panels && [-1, 1].map((side) => (
        <React.Fragment key={side}>
          {panel(side, 260, 240, 1500, 1440, C.graphite, 0, true)}
          {panel(side, 1960, 520, 1080, 560, C.accent_blue, 0.3, false)}
          {panel(side, 1960, 1180, 760, 420, C.builder_blue, 0.55, true)}
          <div style={abs({ left: xd(400, 26, -side), top: 420, width: 26, height: 220 + 40 * live * per9(t, 2), background: C.safety_green, borderRadius: 8 })} />
        </React.Fragment>
      ))}
      {over}
      <NameLockup look={look} cx={GS.cx(1)} p={segment(t, reveal0 + 0.4, reveal0 + 2.05)} t={th} L={LOOP} live={live} />
      <NameLockup look={look} cx={GS.cx(3)} p={segment(t, reveal0 + 0.4, reveal0 + 2.05)} t={th} L={LOOP} live={live} />
      <CentreCard look={look} logo={logo} mode="logo" t={th} L={LOOP} reveal={segment(t, reveal0, reveal0 + 1.55)} live={live} />
    </>
  );
}
