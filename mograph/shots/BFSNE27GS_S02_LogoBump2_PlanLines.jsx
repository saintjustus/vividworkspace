// BFSNE27GS S02 LogoBump2_PlanLines: Logo bumper variation 2, light look (round 1 motion test). Owner: B.
// 2.5D (DOM layers + a parallax camera). Dark look: S12.
//
// Idea: the brand's own drawing system at stage scale. Rounded brand panels with offset outlines slam in from the
// outer edges of 1 + 5 on layered depths; Digital Blue plan lines with rounded elbows and square nodes race in from
// the far edges, carry a short thick bar each, cross 2 + 4 and land on the centre card's outline, which opens on the
// logo while the name lands on 2 + 4. The camera pulls back through the intro so everything converges inward.
// Hold (7-16 s, seamless 9 s loop): bars keep gliding inward along the lines, panels and outlines drift, nodes breathe.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider, Scene, Layer, Move, routeAt, Stage } from "../lib/bfs.jsx";
import { GS, LOOKS, per, env, useGsAssets, Backdrop, Seams, CentreCard, NameLockup, RoundOutline, rgba, C } from "../lib/gs.jsx";
import { clamp, lerp, segment, BFS_EASE } from "../lib/math.js";

export const meta = {
  job: "BFSNE27GS", shot: "S02", name: "LogoBump2_PlanLines", owner: "B", look: "light",
  title: "Logo bumper 2 (light): brand panels and plan lines race in from the outer screens to the centre logo card",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 16, seed: 2702,
  checkpoints: [0.5, 1.2, 2, 3, 4, 5, 7, 9.5, 12, 15.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const INTRO = 7, LOOP = 9, W = GS.W, H = GS.H;
const mirrorPts = (pts) => pts.map(([x, y]) => [W - x, y]);

// Routes (left side, design px), drawn from the far edge toward the card. a/b: draw window (s).
const ROUTES = [
  { pts: [[-100, 220], [2600, 220], [2600, 420], [6450, 420], [6450, 660], [7330, 660]], a: 0.15, b: 3.7, w: 12 },
  { pts: [[-100, 1700], [3100, 1700], [3100, 1520], [6450, 1520], [6450, 1260], [7330, 1260]], a: 0.3, b: 3.9, w: 12 },
  { pts: [[-100, 1130], [2100, 1130], [2100, 1430], [3300, 1430]], a: 0.05, b: 1.9, w: 9 },
  { pts: [[-100, 700], [1150, 700], [1150, 520], [1900, 520]], a: 0.0, b: 1.4, w: 9 },
];
// Panels (left side): rounded brand boxes on layered depths.
const PANELS = [
  { x: 260, y: 300, w: 1560, h: 880, fill: "panel", z: 260, at: 0.1, out: [44, 44] },
  { x: 1240, y: 980, w: 1820, h: 720, fill: "panel2", z: 0, at: 0.3, out: [-40, 40] },
  { x: 2240, y: 250, w: 980, h: 600, fill: "deep", z: -380, at: 0.5, out: [40, -40] },
  { x: 620, y: 1360, w: 560, h: 380, fill: "line", z: 120, at: 0.65, out: [30, 30] },
];

/** A rounded-elbow path (radius r) through orthogonal points, as SVG d. */
function roundPath(pts, r = 60) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1], [x, y] = pts[i], [nx, ny] = pts[i + 1];
    const l1 = Math.hypot(x - px, y - py), l2 = Math.hypot(nx - x, ny - y), rr = Math.min(r, l1 / 2, l2 / 2);
    const ax = x - ((x - px) / l1) * rr, ay = y - ((y - py) / l1) * rr, bx = x + ((nx - x) / l2) * rr, by = y + ((ny - y) / l2) * rr;
    d += `L${ax} ${ay}Q${x} ${y} ${bx} ${by}`;
  }
  const e = pts[pts.length - 1];
  return d + `L${e[0]} ${e[1]}`;
}
const lenOf = (pts) => pts.slice(1).reduce((a, b, i) => a + Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]), 0);
const reachOf = (pts) => { let acc = 0; const L = lenOf(pts); return [0, ...pts.slice(1).map((b, i) => (acc += Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1])) / L)]; };

function Route({ pts, p, look, width, t, live }) {
  const k = clamp(p);
  const reach = reachOf(pts);
  const ns = 46;
  // intro: a bar rides the draw head; hold: two bars glide inward, periodic in the loop
  const bars = [];
  if (k > 0 && k < 1) bars.push({ u: k, a: 1 });
  for (let j = 0; j < 2; j++) {
    const u = ((((t - INTRO) / LOOP) + j * 0.5 + pts[0][1] / 4000) % 1 + 1) % 1;
    const a = live * Math.min(1, u * 8, (1 - u) * 8);
    if (a > 0.001) bars.push({ u, a });
  }
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "visible" }}>
        <path d={roundPath(pts)} fill="none" stroke={look.line} strokeWidth={width} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} strokeLinecap="square" />
      </svg>
      {pts.slice(1, -1).map((q, i) => {
        const s = ns * clamp((k - reach[i + 1]) * 14) * (1 + 0.12 * live * per(t - INTRO, LOOP, 2, i * 0.13));
        return s > 0.5 && <div key={i} style={{ position: "absolute", left: q[0] - s / 2, top: q[1] - s / 2, width: s, height: s, background: look.line }} />;
      })}
      {bars.map((b, i) => {
        const [x, y] = routeAt(pts, b.u), [x2, y2] = routeAt(pts, Math.max(0, b.u - 0.004));
        const horiz = Math.abs(x - x2) >= Math.abs(y - y2);
        const L = 200, T = 22;
        return <div key={`b${i}`} style={{ position: "absolute", left: x - (horiz ? L / 2 : T / 2), top: y - (horiz ? T / 2 : L / 2), width: horiz ? L : T, height: horiz ? T : L, background: look.ink, opacity: b.a, borderRadius: 6 }} />;
      })}
    </>
  );
}

function Panel({ P, look, t, fps, side }) {
  const e = BFS_EASE.drop(segment(t, P.at, P.at + 1.0));
  const x = side < 0 ? P.x : W - P.x - P.w;
  const live = env(t, 5, INTRO);
  const dx = live * 26 * per(t - INTRO, LOOP, 1, P.at), dy = live * 18 * per(t - INTRO, LOOP, 1, P.at + 0.25);
  const fill = look[P.fill];
  const pos = (tt) => { const ee = BFS_EASE.drop(segment(tt, P.at, P.at + 1.0)); return [side * (1 - ee) * 3200, 0]; };
  const ox = P.out[0] * side * -1, oy = P.out[1];
  return (
    <Move pos={pos} t={t} fps={fps} gain={0.8} opacity={e > 0 ? 1 : 0}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `translate(${dx}px, ${dy}px)` }}>
        <RoundOutline x={x + ox} y={P.y + oy} w={P.w} h={P.h} r={26} p={segment(t, P.at + 0.6, P.at + 1.5)} color={look.line} width={7} />
        <div style={{ position: "absolute", left: x, top: P.y, width: P.w, height: P.h, background: fill, borderRadius: 26, boxShadow: `0 ${30 + P.z * 0.08}px ${70 + P.z * 0.12}px rgba(2,20,70,${look.key === "dark" ? 0.45 : 0.22})` }} />
        {P.fill === "panel" && <div style={{ position: "absolute", left: x + 80, top: P.y + 80, width: 26, height: 150 * env(t, P.at + 0.8, P.at + 1.4), background: C.digital_blue, borderRadius: 8 }} />}
      </div>
    </Move>
  );
}

export default function Shot({ meta: m, assets }) {
  const t = useT();
  const fps = m.fps;
  const a = useGsAssets(assets);
  const look = { ...LOOKS[m.look || "light"] };
  if (!a) return null;
  if (look.key === "dark") look.deep = rgba(C.limestone_white, 0.1);
  const th = t - INTRO;
  const live = env(t, 5, INTRO);
  const cam = (tt) => { const w = env(tt, 4.5, INTRO); return { x: 0, y: 0, z: lerp(900, 0, BFS_EASE.glide(segment(tt, 0, 5.2))) * (1 - w) + 50 * per(tt - INTRO, LOOP, 1, 0.5) * w }; };
  return (
    <AbsoluteFill>
      <Stage W={W} H={H}>
        <Backdrop look={look} glow={0.5} grid />
        <FontProvider font={a.font}>
          <Scene W={W} H={H} cam={cam} D={6000} t={t} fps={fps}>
            {[...PANELS].sort((p, q) => p.z - q.z).map((P, i) => (
              <Layer key={i} z={P.z} blur={false}>
                <Panel P={P} look={look} t={t} fps={fps} side={-1} />
                <Panel P={P} look={look} t={t} fps={fps} side={1} />
              </Layer>
            ))}
            <Layer z={0} blur={false}>
              {ROUTES.map((R, i) => <Route key={i} pts={R.pts} width={R.w} look={look} t={t} live={live} p={BFS_EASE.glide(segment(t, R.a, R.b))} />)}
              {ROUTES.map((R, i) => <Route key={`r${i}`} pts={mirrorPts(R.pts)} width={R.w} look={look} t={t} live={live} p={BFS_EASE.glide(segment(t, R.a, R.b))} />)}
            </Layer>
          </Scene>
          <NameLockup look={look} cx={GS.cx(1)} p={segment(t, 4.0, 6.0)} t={th} L={LOOP} live={live} />
          <NameLockup look={look} cx={GS.cx(3)} p={segment(t, 4.0, 6.0)} t={th} L={LOOP} live={live} />
          <CentreCard look={look} logo={a.logo.url} mode="logo" t={th} L={LOOP} reveal={segment(t, 3.5, 5.5)} live={live} />
        </FontProvider>
        <Seams look={look} />
      </Stage>
    </AbsoluteFill>
  );
}
