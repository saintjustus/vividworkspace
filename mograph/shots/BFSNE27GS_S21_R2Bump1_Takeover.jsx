// BFSNE27GS S21 R2Bump1_Takeover: round 2, Logo bumper direction 1 (the main template; Ian's idea, 18 Dec). Owner: B.
// 2D mograph in DOM with a 2.5D camera zoom-through. Colour-led: Dark Navy, Builder Blue, Accent Blue, Digital Blue,
// Graphite, Safety Green, Limestone, a touch of Builder Red.
//
// Beats (16 s: 7 s intro, then an exact 9 s hold loop):
//   0.0  brand lines and their rectangles streak in from the outer edges of 1 + 5
//   0.35 colour bands expand from the outer edges and take over 1 + 5, then 2 + 4
//   1.7  the camera zooms through layers of frames, panels and nodes (depth in the 2D space)
//   2.7  a Graphite swipe takes the canvas from both outer edges, carrying lines and their rectangles rushing across
//   3.3  Safety Green squares pop, expand and take over every screen
//   4.1  the green breaks from the centre out and reveals the hold: centre logo card, name on 2 + 4, panels and rails
//   7-16 hold loop: bars glide inward on the rails, nodes breathe, panels drift, the card's node, outline and sheen move
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { GS, LOOKS, per, env, useGsAssets, Seams, PunchStage, CentreCard, NameLockup, RoundOutline, rgba, C, abs } from "../lib/gs.jsx";
import { rng, clamp, lerp, segment, hash01, BFS_EASE, cubicOut, cubicIn } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S21", name: "R2Bump1_Takeover", owner: "B",
  title: "Round 2 Logo bumper 1: brand shapes take over, camera zooms through, Graphite swipe, green squares take over, logo",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2721,
  checkpoints: [0.3, 0.8, 1.4, 2.2, 2.9, 3.4, 3.8, 4.3, 5.2, 7, 11, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const INTRO = 7, LOOP = 9, W = GS.W, H = GS.H, HALF = W / 2, FPS = 30;
const per9 = (t, k = 1, ph = 0) => per(t - INTRO, LOOP, k, ph);
const mx = (x, w, side) => (side < 0 ? x : W - x - w);          // mirror a box for the right side
const fast = (t, a, b) => cubicOut(segment(t, a, b));
const R = (s) => rng(s);

// ---------------------------------------------------------------- 1. streaks (lines + their rectangles)
function useStreaks() {
  return useMemo(() => {
    const r = R(meta.seed), out = [];
    const cols = [C.digital_blue, C.digital_blue, C.digital_blue, C.limestone_white, C.accent_blue, C.safety_green];
    for (const side of [-1, 1]) for (let i = 0; i < 46; i++) {
      const burst = i < 30 ? 0 : 1;
      out.push({ side, y: 40 + r() * 1840, h: r() < 0.75 ? 6 + r() * 6 : 22 + r() * 16, len: 500 + r() * 2200, col: cols[Math.floor(r() * cols.length)],
        t0: (burst ? 0.75 : 0) + r() * 0.7, dur: 0.55 + r() * 0.45, xEnd: 4200 + r() * 4600, bar: r() < 0.45 });
    }
    return out;
  }, []);
}
function Streaks({ t }) {
  const S = useStreaks();
  return S.map((s, i) => {
    if (t < s.t0 || t > s.t0 + s.dur) return null;
    const head = (tt) => lerp(-200, s.xEnd, fast(tt, s.t0, s.t0 + s.dur));
    const hx = head(t), v = hx - head(t - 1 / FPS);
    const len = s.len + Math.abs(v) * 2.2;
    const a = 1 - segment(t, s.t0 + s.dur * 0.7, s.t0 + s.dur);
    const x = hx - len;
    return (
      <React.Fragment key={i}>
        <div style={abs({ left: mx(x, len, s.side), top: s.y, width: len, height: s.h, background: s.col, opacity: a })} />
        {s.bar && <div style={abs({ left: mx(hx - 260, 260, s.side), top: s.y - 14 + s.h / 2, width: 260, height: 28, background: s.col === C.limestone_white ? C.safety_green : C.limestone_white, opacity: a, borderRadius: 6 })} />}
      </React.Fragment>
    );
  });
}

// ---------------------------------------------------------------- 2. takeover bands
const BANDS = [
  { y: 0, h: 960, c: C.accent_blue, t0: 0.35, d: 0.55, x: 3456 },
  { y: 960, h: 960, c: C.builder_blue, t0: 0.45, d: 0.55, x: 3456 },
  { y: 620, h: 90, c: C.digital_blue, t0: 0.7, d: 0.45, x: 5200 },
  { y: 0, h: 1920, c: C.builder_blue, t0: 0.95, d: 0.6, x: 3456 },
  { y: 1400, h: 120, c: C.safety_green, t0: 1.05, d: 0.5, x: 6100 },
  { y: 0, h: 1180, c: C.accent_blue, t0: 1.2, d: 0.6, x: 6912 },
  { y: 1180, h: 740, c: C.builder_blue, t0: 1.32, d: 0.6, x: 6912 },
  { y: 300, h: 60, c: C.limestone_white, t0: 1.4, d: 0.45, x: 7600 },
  { y: 1640, h: 70, c: C.builder_red, t0: 1.5, d: 0.45, x: 6400 },
  { y: 0, h: 1920, c: C.dark_navy, t0: 1.62, d: 0.5, x: 7900 },
];
function Bands({ t }) {
  return BANDS.flatMap((b, i) => [-1, 1].map((side) => {
    if (t < b.t0) return null;
    const w = b.x * BFS_EASE.drop(segment(t, b.t0, b.t0 + b.d));
    const edge = side < 0 ? w : W - w;
    return (
      <React.Fragment key={`${i}${side}`}>
        <div style={abs({ left: mx(0, w, side), top: b.y, width: w, height: b.h, background: b.c })} />
        {b.h > 400 && <div style={abs({ left: edge - (side < 0 ? 18 : 0), top: b.y + b.h / 2 - 120, width: 18, height: 240, background: C.digital_blue, borderRadius: 5 })} />}
        {b.h > 400 && <RoundOutline x={mx(-40, w, side) + side * -1 * 0} y={b.y + 44} w={Math.max(1, w - 60)} h={b.h - 88} r={26} color={rgba(C.digital_blue, 0.85)} width={8} />}
      </React.Fragment>
    );
  }));
}

// ---------------------------------------------------------------- 3. zoom-through layers
function useZoomItems() {
  return useMemo(() => {
    const r = R(meta.seed + 3), out = [];
    for (let i = 0; i < 14; i++) {
      const kind = r();
      const w = 900 + r() * 2600, h = w * (0.35 + r() * 0.35);
      const it = { x: 600 + r() * 7600, y: 200 + r() * 1500, w, h, z: -2600 + r() * 4200,
        kind: kind < 0.45 ? "outline" : kind < 0.75 ? "panel" : "node", col: [C.accent_blue, C.builder_blue, C.graphite, C.digital_blue][Math.floor(r() * 4)] };
      out.push({ ...it, side: -1 }, { ...it, side: 1 });   // mirrored pairs
    }
    return out.sort((a, b) => a.z - b.z);
  }, []);
}
const D = 3200;
const camZ = (t) => 3600 * cubicIn(segment(t, 1.7, 3.05));
function Zoom({ t }) {
  const items = useZoomItems();
  const a = env(t, 1.45, 1.85);
  if (t < 1.45 || t > 3.1) return null;
  const cz = camZ(t);
  return items.map((it, i) => {
    const dz = D - cz - it.z;
    if (dz < 180) return null;
    const f = D / dz;
    const cx = mx(it.x, 0, it.side) - (it.side < 0 ? 0 : 0), cy = it.y;
    const sx = HALF + (cx - HALF) * f, sy = H / 2 + (cy - H / 2) * f;
    const w = it.kind === "node" ? 90 * f : it.w * f, h = it.kind === "node" ? 90 * f : it.h * f;
    const o = a * clamp((dz - 180) / 500);
    if (it.kind === "outline") return <RoundOutline key={i} x={sx - w / 2} y={sy - h / 2} w={w} h={h} r={26 * f} color={C.digital_blue} width={Math.max(4, 8 * f)} opacity={o} />;
    return <div key={i} style={abs({ left: sx - w / 2, top: sy - h / 2, width: w, height: h, background: it.kind === "node" ? C.safety_green : it.col, borderRadius: it.kind === "node" ? 8 * f : 26 * f, opacity: o })} />;
  });
}

// ---------------------------------------------------------------- 4. Graphite swipe with lines + rectangles
const SW_A = 2.7, SW_B = 3.5;
function useSwipeLines() {
  return useMemo(() => {
    const r = R(meta.seed + 5), out = [];
    for (let i = 0; i < 9; i++) out.push({ y: 160 + i * 200 + r() * 60, w: r() < 0.3 ? 10 : 5, col: r() < 0.5 ? C.digital_blue : rgba(C.limestone_white, 0.7), bars: 1 + Math.floor(r() * 3), lead: 200 + r() * 1800, sp: 0.75 + r() * 0.5, bc: [C.safety_green, C.limestone_white, C.digital_blue][Math.floor(r() * 3)] });
    return out;
  }, []);
}
function Swipe({ t }) {
  const L = useSwipeLines();
  if (t < SW_A || t > 4.12) return null;
  const k = BFS_EASE.drop(segment(t, SW_A, SW_B)), w = HALF * k;
  return [-1, 1].map((side) => (
    <React.Fragment key={side}>
      <div style={abs({ left: mx(0, w, side), top: 0, width: w, height: H, background: C.graphite })} />
      <div style={abs({ left: (side < 0 ? w : W - w) - 9, top: 0, width: 18, height: H, background: C.digital_blue, opacity: k < 1 ? 1 : 0 })} />
      {L.map((l, i) => {
        const reach = Math.min(HALF, w + l.lead * (1 - k));
        const bars = [];
        for (let j = 0; j < l.bars; j++) {
          const u = clamp(fast(t, SW_A + j * 0.12, SW_A + j * 0.12 + 0.75 / l.sp));
          const bx = lerp(-400, HALF - 200, u);
          if (u > 0 && u < 1) bars.push(<div key={j} style={abs({ left: mx(bx, 340, side), top: l.y - 16, width: 340, height: 32, background: l.bc, borderRadius: 6 })} />);
        }
        return (
          <React.Fragment key={i}>
            <div style={abs({ left: mx(0, reach, side), top: l.y - l.w / 2, width: reach, height: l.w, background: l.col })} />
            {bars}
          </React.Fragment>
        );
      })}
    </React.Fragment>
  ));
}

// ---------------------------------------------------------------- 5. green squares take over, then break centre-out
const PITCH = 240;
function useCells() {
  return useMemo(() => {
    const cols = Math.ceil(W / PITCH), rows = Math.ceil(H / PITCH), out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = c * PITCH + PITCH / 2, y = r * PITCH + PITCH / 2, u = Math.abs(x - HALF) / HALF;
      out.push({ x, y, on: 3.25 + (1 - u) * 0.35 + hash01(r, c, 1) * 0.1, off: 4.15 + u * 0.55 + hash01(r, c, 2) * 0.12 });
    }
    return out;
  }, []);
}
function Squares({ t }) {
  const cells = useCells();
  if (t < 3.25 || t > 5.0) return null;
  return cells.map((q, i) => {
    const grow = BFS_EASE.drop(segment(t, q.on, q.on + 0.32)), shrink = cubicIn(segment(t, q.off, q.off + 0.28));
    const s = (PITCH + 6) * Math.min(1, grow * 1.08) * (1 - shrink);
    if (s < 1) return null;
    return <div key={i} style={abs({ left: q.x - s / 2, top: q.y - s / 2, width: s, height: s, background: C.safety_green, borderRadius: Math.min(18, s * 0.12) })} />;
  });
}

// ---------------------------------------------------------------- 6. the hold scene (revealed by the green)
const RAILS = [{ y: 330, w: 8 }, { y: 1590, w: 8 }];
function Hold({ t, look, logo }) {
  const th = t - INTRO, live = env(t, 5.4, INTRO);
  const settle = (d) => (1 - BFS_EASE.drop(segment(t, 4.15, 5.3))) * d;
  const panel = (side, x, y, w, h, c, ph, ol) => {
    const dx = live * 30 * per9(t, 1, ph), dy = live * 18 * per9(t, 1, ph + 0.25);
    const X = mx(x, w, side) + side * -1 * settle(500) + side * -dx;
    return (
      <>
        {ol && <RoundOutline x={X + side * -44} y={y + 44 + dy} w={w} h={h} r={28} color={C.digital_blue} width={8} />}
        <div style={abs({ left: X, top: y + dy, width: w, height: h, background: c, borderRadius: 28 })} />
      </>
    );
  };
  return (
    <>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: C.dark_navy })} />
      <div style={abs({ left: W / 2 - 9000, top: H / 2 - 2600, width: 18000, height: 5200, opacity: 0.6, background: `radial-gradient(closest-side, ${rgba(C.builder_blue, 0.95)}, ${rgba(C.builder_blue, 0)})` })} />
      {[-1, 1].map((side) => (
        <React.Fragment key={side}>
          {panel(side, 260, 240, 1500, 1440, C.graphite, 0, true)}
          {panel(side, 1960, 520, 1080, 560, C.accent_blue, 0.3, false)}
          {panel(side, 1960, 1180, 760, 420, C.builder_blue, 0.55, true)}
          <div style={abs({ left: mx(400, 26, side), top: 420, width: 26, height: 220 + 40 * live * per9(t, 2), background: C.safety_green, borderRadius: 8 })} />
          {RAILS.map((rl, i) => {
            const x0 = rl.short ? 3200 : 3100, x1 = 7300;
            const p = BFS_EASE.glide(segment(t, 4.2 + i * 0.1, 5.1 + i * 0.1));
            const len = (x1 - x0) * p;
            const bars = [0, 0.5].map((o, j) => {
              const u = (((th / LOOP) * 2 + o + i * 0.17) % 1 + 1) % 1, a = live * Math.min(1, u * 8, (1 - u) * 8);
              return <div key={j} style={abs({ left: mx(lerp(x0, x1 - 260, u), 260, side), top: rl.y - 14, width: 260, height: 28, background: j ? C.safety_green : C.limestone_white, opacity: a, borderRadius: 6 })} />;
            });
            const n = 44 * (1 + 0.18 * live * per9(t, 2, i * 0.2));
            return (
              <React.Fragment key={i}>
                <div style={abs({ left: mx(x0, len, side), top: rl.y - rl.w / 2, width: len, height: rl.w, background: C.digital_blue })} />
                {p > 0.98 && <div style={abs({ left: mx(x0 - n / 2, n, side), top: rl.y - n / 2, width: n, height: n, background: i === 1 ? C.safety_green : C.digital_blue })} />}
                {bars}
              </React.Fragment>
            );
          })}
        </React.Fragment>
      ))}
      <NameLockup look={look} cx={GS.cx(1)} p={segment(t, 4.55, 6.2)} t={th} L={LOOP} live={live} />
      <NameLockup look={look} cx={GS.cx(3)} p={segment(t, 4.55, 6.2)} t={th} L={LOOP} live={live} />
      <CentreCard look={look} logo={logo} mode="logo" t={th} L={LOOP} reveal={segment(t, 4.15, 5.7)} live={live} />
    </>
  );
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS.dark;
  if (!a) return null;
  // impact punches on the big hits (scale about the centre), 1 in the hold
  const hit = (h) => (t >= h ? Math.exp(-(t - h) * 9) * Math.sin(Math.min(1, (t - h) * 12) * Math.PI) : 0);
  const punch = 1 + 0.022 * (hit(0.95) + hit(2.05) + hit(3.5) + hit(4.02) + hit(4.2));
  const introOn = t < 4.2;
  return (
    <AbsoluteFill>
      <PunchStage punch={punch} background={C.dark_navy}>
        <div style={abs({ left: 0, top: 0, width: W, height: H })}>
          <FontProvider font={a.font}>
            <Hold t={t} look={look} logo={a.logo.url} />
            {introOn && t < 3.55 && <div style={abs({ left: 0, top: 0, width: W, height: H, background: C.dark_navy })} />}
            {introOn && t < 3.55 && <Bands t={t} />}
            {introOn && t < 3.55 && <Streaks t={t} />}
            {introOn && <Zoom t={t} />}
            <Swipe t={t} />
            <Squares t={t} />
          </FontProvider>
        </div>
      </PunchStage>
      <PunchStage><Seams look={look} /></PunchStage>
    </AbsoluteFill>
  );
}
