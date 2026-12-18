// BFSNE27GS S07 Plate2_PlanFlow: Sessions animated backplate variation 2, light look (round 1 motion test). Owner: B.
// 2.5D (DOM layers, slow parallax). Dark look: S17. 24 s seamless loop.
//
// Idea: the brand's drawing system as a calm, always-moving field. The plan grid drifts toward the centre on both
// halves; Digital Blue lines with rounded elbows and square nodes step in from the outer edges to the centre card, with
// short thick bars gliding along them inward; rounded brand panels with offset outlines float on 1 + 5 on two depths.
// Centre: the card with logo + BUILT FOR HOW YOU BUILD, moving gently and safe to freeze on any frame.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider, routeAt, Stage } from "../lib/bfs.jsx";
import { GS, LOOKS, per, useGsAssets, Seams, CentreCard, RoundOutline, rgba, C, abs } from "../lib/gs.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S07", name: "Plate2_PlanFlow", owner: "B", look: "light",
  title: "Sessions backplate 2 (light): plan grid, lines, nodes and bars flow inward to the centre card",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2707,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24, W = GS.W, H = GS.H, HALF = W / 2;
const fr = (x) => ((x % 1) + 1) % 1;

const ROUTES = [
  { pts: [[-60, 300], [2300, 300], [2300, 520], [6420, 520], [6420, 700], [7320, 700]], bars: 3, k: 2, w: 10 },
  { pts: [[-60, 1620], [2800, 1620], [2800, 1440], [6420, 1440], [6420, 1220], [7320, 1220]], bars: 3, k: 2, w: 10 },
  { pts: [[-60, 960], [1500, 960], [1500, 1180], [3420, 1180]], bars: 2, k: 1, w: 8 },
  { pts: [[-60, 120], [900, 120], [900, 280]], bars: 1, k: 1, w: 7 },
  { pts: [[3500, 1340], [4500, 1340], [4500, 1240], [6000, 1240]], bars: 2, k: 1, w: 7 },
];
const PANELS = [
  { x: 380, y: 420, w: 1400, h: 760, fill: "panel", d: 1, ph: 0 },
  { x: 1460, y: 1040, w: 1500, h: 560, fill: "panel2", d: 0.6, ph: 0.3 },
  { x: 2180, y: 260, w: 820, h: 480, fill: "deep", d: 0.4, ph: 0.6 },
  { x: 4200, y: 760, w: 1300, h: 420, fill: "outline", d: 0.3, ph: 0.15 },
];

function roundPath(pts, r = 70) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1], [x, y] = pts[i], [nx, ny] = pts[i + 1];
    const l1 = Math.hypot(x - px, y - py), l2 = Math.hypot(nx - x, ny - y);
    if (!l1 || !l2) continue;
    const rr = Math.min(r, l1 / 2, l2 / 2);
    d += `L${x - ((x - px) / l1) * rr} ${y - ((y - py) / l1) * rr}Q${x} ${y} ${x + ((nx - x) / l2) * rr} ${y + ((ny - y) / l2) * rr}`;
  }
  const e = pts[pts.length - 1];
  return d + `L${e[0]} ${e[1]}`;
}

function Route({ R, look, t, mirror }) {
  const pts = mirror ? R.pts.map(([x, y]) => [W - x, y]) : R.pts;
  const bars = [];
  for (let j = 0; j < R.bars; j++) {
    const u = fr(j / R.bars + (t / L) * R.k + R.pts[0][1] / 3000);
    bars.push({ u, a: Math.min(1, u * 10, (1 - u) * 10) });
  }
  return (
    <>
      <svg style={abs({ left: 0, top: 0, width: 1, height: 1, overflow: "visible" })}>
        <path d={roundPath(pts)} fill="none" stroke={look.line} strokeWidth={R.w} strokeLinecap="square" />
      </svg>
      {pts.slice(1, -1).map((q, i) => { const s = 46 * (1 + 0.15 * per(t, L, 3, i * 0.17 + R.pts[0][1] / 2000)); return <div key={i} style={abs({ left: q[0] - s / 2, top: q[1] - s / 2, width: s, height: s, background: look.line })} />; })}
      {(() => { const e = pts[pts.length - 1]; return <div style={abs({ left: e[0] - 18, top: e[1] - 18, width: 36, height: 36, border: `7px solid ${look.line}`, boxSizing: "border-box", background: look.bg })} />; })()}
      {bars.map((b, i) => {
        const [x, y] = routeAt(pts, b.u), [x2, y2] = routeAt(pts, Math.max(0, b.u - 0.003));
        const horiz = Math.abs(x - x2) >= Math.abs(y - y2), LL = 210, T = 24;
        return <div key={i} style={abs({ left: x - (horiz ? LL / 2 : T / 2), top: y - (horiz ? T / 2 : LL / 2), width: horiz ? LL : T, height: horiz ? T : LL, background: look.ink, opacity: b.a, borderRadius: 6 })} />;
      })}
    </>
  );
}

function Panel({ P, look, t, mirror }) {
  const dx = 40 * P.d * per(t, L, 1, P.ph), dy = 26 * P.d * per(t, L, 1, P.ph + 0.25);
  const x = (mirror ? W - P.x - P.w : P.x) + (mirror ? -dx : dx), y = P.y + dy;
  const ox = (mirror ? -1 : 1) * (40 + 10 * per(t, L, 2, P.ph)), oy = 40 + 10 * per(t, L, 2, P.ph + 0.3);
  const shadow = `0 ${24 + 30 * P.d}px ${60 + 40 * P.d}px rgba(2,20,70,${look.key === "dark" ? 0.45 : 0.2})`;
  return (
    <>
      <RoundOutline x={x + ox} y={y + oy} w={P.w} h={P.h} r={26} color={look.line} width={7} />
      {P.fill !== "outline" && <div style={abs({ left: x, top: y, width: P.w, height: P.h, background: look[P.fill], borderRadius: 26, boxShadow: shadow })} />}
      {P.fill === "panel" && <div style={abs({ left: (mirror ? x + P.w - 106 : x + 80), top: y + 90, width: 26, height: 170 + 30 * per(t, L, 2, P.ph), background: C.digital_blue, borderRadius: 8 })} />}
    </>
  );
}

/** The plan grid, drifting inward on each half: exactly one major cell (480 px) per loop. */
function DriftGrid({ look, t }) {
  const o = (t / L) * 480;
  const bg = (pos) => ({
    backgroundImage: `linear-gradient(${look.gridMajor} 3px, transparent 3px), linear-gradient(90deg, ${look.gridMajor} 3px, transparent 3px), linear-gradient(${look.grid} 2px, transparent 2px), linear-gradient(90deg, ${look.grid} 2px, transparent 2px)`,
    backgroundSize: "480px 480px, 480px 480px, 120px 120px, 120px 120px", backgroundPosition: `${pos}px 0, ${pos}px 0, ${pos}px 0, ${pos}px 0`,
  });
  return (
    <>
      <div style={abs({ left: 0, top: 0, width: HALF, height: H, ...bg(o) })} />
      <div style={abs({ left: HALF, top: 0, width: HALF, height: H, ...bg(-o) })} />
    </>
  );
}

export default function Shot({ meta: m, assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = { ...LOOKS[m.look || "light"] };
  if (!a) return null;
  if (look.key === "dark") look.deep = rgba(C.limestone_white, 0.1);
  return (
    <AbsoluteFill>
      <Stage W={W} H={H} background={look.bg}>
        <div style={abs({ left: W / 2 - 9000, top: H / 2 - 2600, width: 18000, height: 5200, opacity: 0.5, background: `radial-gradient(closest-side, ${rgba(look.hi, 0.9)}, ${rgba(look.hi, 0)})` })} />
        <DriftGrid look={look} t={t} />
        {PANELS.map((P, i) => <Panel key={i} P={P} look={look} t={t} />)}
        {PANELS.map((P, i) => <Panel key={`m${i}`} P={P} look={look} t={t} mirror />)}
        {ROUTES.map((R, i) => <Route key={i} R={R} look={look} t={t} />)}
        {ROUTES.map((R, i) => <Route key={`m${i}`} R={R} look={look} t={t} mirror />)}
        <FontProvider font={a.font}><CentreCard look={look} logo={a.logo.url} mode="plate" t={t} L={L} /></FontProvider>
        <Seams look={look} />
      </Stage>
    </AbsoluteFill>
  );
}
