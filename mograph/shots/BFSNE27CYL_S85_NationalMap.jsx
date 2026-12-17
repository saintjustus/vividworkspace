// BFSNE27CYL S85 NationalMap: brand-update concept 6 of 10 (Isaiah, 17 Dec 2026). Owner: A.
// The client's new capability map (2194-25 New Capability Maps Aug 26 V1.ai, vectors extracted) with the real
// location list (BFS_LocationData_12.16.2026.xlsx: 567 locations, 43 states, projected onto the .ai map, median
// fit error 0.1 pt) on the expo cylinder, 4606x1728 rendered 1:1, 24 s seamless loop, two-sided (period 2303).
// Three depths: a still plan grid (far), the map pair drifting slowly (mid, 96 px/s), and see-through stat cards
// plus a photo collage (near, 192 px/s) that slide in with motion blur on a 12 s cycle, in the style of the
// client's Map_Motion comp. A highlight wave sweeps west to east every 12 s and rings each location as it passes.
// Stats are the client comp's working figures ("~550 Locations, 43 States, 29K+ Team Members, 140K+ Customers
// Served, 10M+ Doors Produced Annually") until BFS validates them. Bold digits are Regular digits emboldened
// (stand-ins until BFS sends the Brother 1816 OTFs). Nothing key below y 1469 (bottom 15 %, N27).
import React, { useMemo } from "react";
import { Img } from "remotion";
import {
  C, EASE, env, rgba, abs, clamp, lerp, segment, useClock, useJson, FontProvider, Stage, WrapLayer, Move,
  PlanFrame, SeeCard, Type, useMeasure, OneDot,
} from "../lib/bfs.jsx";

const SRC = "D:/MotionPipeline/brandupdate/src";
export const meta = {
  job: "BFSNE27CYL",
  shot: "S85",
  name: "NationalMap",
  owner: "A",
  title: "Brand update concept 6: national map from the real location data, see-through stat cards, parallax drift",
  design: { width: 4606, height: 1728 },
  fps: 30,
  seconds: 24,
  seed: 1785,
  checkpoints: [0, 1, 3, 6, 9, 11.5, 12.5, 15, 18, 21, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    map: { src: `${SRC}/bfs_map.json` },
    truck: { src: `${SRC}/guide_p04_x9.png`, screenPx: 600 },
    truss: { src: `${SRC}/guide_p05_x17.png`, screenPx: 300 },
    aerial: { src: `${SRC}/guide_p06_x26.png`, screenPx: 300 },
    house: { src: `${SRC}/guide_p04_x11.png`, screenPx: 300 },
  },
};

const W = 4606, H = 1728, P = 2303, T = 24;
const MAP = { s: 1.6, x: 40, y: 84 };            // page units -> px inside one period
const LOB = {
  Yard: C.safety_green, "Home Center": C.safety_green,
  Components: C.builder_red,
  Millwork: C.digital_blue,
  Install: C.limestone_white, DC: C.limestone_white, Other: C.limestone_white, Admin: C.limestone_white,
};
const LEGEND = [["LUMBER & YARDS", C.safety_green], ["COMPONENTS", C.builder_red], ["MILLWORK", C.digital_blue], ["INSTALL & OTHER", C.limestone_white]];

/** Cyclic phase 0..1 of t in a cycle of `per` seconds, offset by `off`. */
const cyc = (t, per, off = 0) => ((((t + off) % per) + per) % per) / per;

// ---------------------------------------------------------------- the map (one copy)
function MapArt({ map, t }) {
  const dots = useMemo(() => {
    const ls = map.locations.filter((l) => l.st !== "AK").map((l) => ({ x: l.x, y: l.y, c: LOB[l.lob] || C.limestone_white }));
    const ak = map.aiDots.filter(([x, y]) => x < 330 && y > 560).map(([x, y]) => ({ x, y, c: C.safety_green }));
    return [...ls, ...ak];
  }, [map]);
  // highlight wave: west to east across the land every 12 s (two passes per loop); each dot's timing is cyclic
  const SPAN = 1300, PER = 12;
  return (
    <svg width={map.w * MAP.s} height={map.h * MAP.s} viewBox={`0 0 ${map.w} ${map.h}`} style={abs({ left: MAP.x, top: MAP.y, overflow: "visible" })}>
      <defs>
        {Object.values(C).map((c) => (
          <radialGradient key={c} id={`g${c.slice(1)}`}>
            <stop offset="0" stopColor={c} stopOpacity="0.85" />
            <stop offset="0.35" stopColor={c} stopOpacity="0.35" />
            <stop offset="1" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <g fill={rgba(C.builder_blue, 0.34)} stroke="none">
        {map.land.map((l, i) => <path key={i} d={l.d} />)}
      </g>
      <g fill="none" stroke={rgba(C.digital_blue, 0.5)} strokeWidth={0.55} strokeLinejoin="round">
        {map.borders.map((b, i) => <path key={i} d={b.d} />)}
      </g>
      {dots.map((d, i) => {
        const tPass = ((d.x + 60) / SPAN) * PER;
        const since = (((t - tPass) % PER) + PER) % PER;  // seconds since the wave passed (cyclic)
        const ring = since < 1.6 ? since / 1.6 : -1;
        const dd = (Math.min(since, PER - since) * SPAN) / PER;
        const boost = Math.exp(-(dd * dd) / (2 * 40 * 40));
        return (
          <g key={i}>
            <circle cx={d.x} cy={d.y} r={8 + 5 * boost} fill={`url(#g${d.c.slice(1)})`} />
            {ring >= 0 && <circle cx={d.x} cy={d.y} r={2.5 + 14 * EASE.drop(ring)} fill="none" stroke={d.c} strokeWidth={0.7} opacity={0.8 * (1 - ring)} />}
            <circle cx={d.x} cy={d.y} r={1.9 + 0.8 * boost} fill={d.c} />
          </g>
        );
      })}
    </svg>
  );
}

function Legend({ x, y }) {
  const measure = useMeasure();
  let cx = x;
  return LEGEND.map(([label, c]) => {
    const w = measure(label, { weight: "bold", size: 30 });
    const el = (
      <React.Fragment key={label}>
        <div style={abs({ left: cx, top: y + 1, width: 22, height: 22, borderRadius: 11, background: c, boxShadow: `0 0 14px ${rgba(c, 0.7)}` })} />
        <Type text={label} weight="bold" size={30} fill={C.limestone_white} x={cx + 38} y={y} />
      </React.Fragment>
    );
    cx += w + 100;
    return el;
  });
}

// ---------------------------------------------------------------- near layer: stat cards and collage
function StatList({ x, y }) {
  const measure = useMeasure();
  const rows = [["~550", "Locations"], ["43", "States"], ["29K+", "Team Members"]];
  const ns = 70, ls = 58, lh = 92, pad = 44;
  const nw = Math.max(...rows.map(([n]) => measure(n, { weight: "bold", size: ns })));
  const lw = Math.max(...rows.map(([, l]) => measure(l, { weight: "regular", size: ls })));
  const w = pad * 2 + nw + 30 + lw, h = pad * 2 + lh * rows.length - (lh - ns * 0.72);
  return (
    <>
      <PlanFrame x={x - 26} y={y - 26} w={w + 70} h={h + 52} color={C.digital_blue} width={3} radius={6} />
      <div style={abs({ left: x - 26 - 9, top: y - 26 - 9, width: 18, height: 18, background: C.digital_blue })} />
      <SeeCard x={x} y={y} w={w} h={h} tint={C.digital_blue} alpha={0.88} edge={null} radius={10} />
      {rows.map(([n, l], i) => (
        <React.Fragment key={n}>
          <Type text={n} weight="bold" size={ns} fill={C.dark_navy} x={x + pad + nw} y={y + pad + i * lh} align="right" />
          <Type text={l} weight="regular" size={ls} fill={C.dark_navy} x={x + pad + nw + 30} y={y + pad + i * lh + (ns - ls) * 0.72} />
        </React.Fragment>
      ))}
    </>
  );
}

function BigStat({ x, y, num, label, numFill, frame, chipBg, chipFg, size = 190, labelSize = 46 }) {
  const measure = useMeasure();
  const nw = measure(num, { weight: "bold", size });
  const lw = measure(label, { weight: "bold", size: labelSize });
  const cap = size * 0.72;
  const fw = Math.max(nw, lw) + 120, fh = cap + 120;
  return (
    <>
      <SeeCard x={x} y={y} w={fw} h={fh} tint={C.dark_navy} alpha={0.55} edge={null} radius={8} />
      <PlanFrame x={x} y={y} w={fw} h={fh} color={frame} width={3} radius={6} />
      <div style={abs({ left: x - 16, top: y - 16, width: 32, height: 32, border: `3px solid ${frame}`, background: C.dark_navy, boxSizing: "border-box" })} />
      <Type text={num} weight="bold" size={size} fill={numFill} x={x + 50} y={y + 42} />
      <div style={abs({ left: x + 30, top: y + fh - labelSize * 0.55, width: lw + labelSize * 1.3, height: labelSize * 1.5, background: chipBg, borderRadius: 6 })}>
        <Type text={label} weight="bold" size={labelSize} fill={chipFg} x={labelSize * 0.65} y={(labelSize * 1.5 - labelSize * 0.72) / 2} />
      </div>
    </>
  );
}

function Collage({ x, y, assets }) {
  const tile = (src, l, tp, w, h, focus = "50% 50%") => (
    <div style={abs({ left: l, top: tp, width: w, height: h, overflow: "hidden", borderRadius: 4 })}>
      <Img src={src} style={abs({ left: 0, top: 0, width: w, height: h, objectFit: "cover", objectPosition: focus })} />
    </div>
  );
  const w = 620, g = 12;
  return (
    <>
      <PlanFrame x={x - 34} y={y + 70} w={40} h={360} color={C.digital_blue} width={3} radius={4} />
      <div style={abs({ left: x - 40, top: y + 150, width: 14, height: 120, background: C.digital_blue, borderRadius: 3 })} />
      <SeeCard x={x} y={y} w={w} h={520} tint={C.limestone_white} alpha={0.92} edge={C.digital_blue} edgeW={3} radius={6} />
      {tile(_a(assets, "truck"), x + g, y + g, w - g * 2, 270, "50% 55%")}
      {tile(_a(assets, "house"), x + g, y + 270 + g * 2, (w - g * 4) / 3, 226)}
      {tile(_a(assets, "truss"), x + g * 2 + (w - g * 4) / 3, y + 270 + g * 2, (w - g * 4) / 3, 226)}
      {tile(_a(assets, "aerial"), x + g * 3 + ((w - g * 4) / 3) * 2, y + 270 + g * 2, (w - g * 4) / 3, 226)}
    </>
  );
}
const _a = (assets, k) => assets[k];

/** A near-layer card that slides in against the scroll with motion blur, holds, and slides on out, every 12 s. */
function Cycled({ t, fps, off, children }) {
  const pos = (tt) => {
    const u = cyc(tt, 12, off);
    const ein = EASE.drop(segment(u, 0.0, 0.1)), eout = EASE.glide(segment(u, 0.86, 0.96));
    return [(1 - ein) * 620 - eout * 520, 0];
  };
  const u = cyc(t, 12, off);
  const op = clamp(segment(u, 0.0, 0.05) * 1) * (1 - segment(u, 0.9, 0.96));
  return <Move pos={pos} t={t} fps={fps} opacity={op}>{children}</Move>;
}

function Shot({ assets, data }) {
  const { t, fps } = useClock();
  const back = (tt) => (-P * tt) / T;          // mid layer: one period per loop (96 px/s), leftward
  const near = (tt) => (-2 * P * tt) / T;      // near layer: two periods per loop (192 px/s)
  return (
    <>
      {/* far: a still plan grid whose cells divide the circumference exactly (seamless) */}
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: C.dark_navy })} />
      <div style={abs({ left: 0, top: 0, width: W, height: H,
        backgroundImage: `linear-gradient(${rgba(C.digital_blue, 0.1)} 1.5px, transparent 1.5px), linear-gradient(90deg, ${rgba(C.digital_blue, 0.1)} 1.5px, transparent 1.5px), linear-gradient(${rgba(C.digital_blue, 0.045)} 1px, transparent 1px), linear-gradient(90deg, ${rgba(C.digital_blue, 0.045)} 1px, transparent 1px)`,
        backgroundSize: `${W / 18}px ${W / 18}px, ${W / 18}px ${W / 18}px, ${W / 72}px ${W / 72}px, ${W / 72}px ${W / 72}px` })} />
      {/* mid: the map pair */}
      <WrapLayer W={W} H={H} period={P} shift={back} t={t} fps={fps}>
        <MapArt map={data.map} t={t} />
        <Legend x={MAP.x + 380} y={1372} />
      </WrapLayer>
      {/* near: stat cards and the photo collage */}
      <WrapLayer W={W} H={H} period={P} shift={near} t={t} fps={fps}>
        <Cycled t={t} fps={fps} off={0}><StatList x={160} y={190} /></Cycled>
        <Cycled t={t} fps={fps} off={-0.9}><BigStat x={860} y={600} num="140K+" label="Customers Served" numFill={C.limestone_white} frame={C.safety_green} chipBg={C.limestone_white} chipFg={C.graphite} /></Cycled>
        <Cycled t={t} fps={fps} off={-1.8}><BigStat x={1480} y={170} num="10M+" label="Doors Produced Annually" numFill={C.digital_blue} frame={C.digital_blue} chipBg={C.digital_blue} chipFg={C.dark_navy} /></Cycled>
        <Cycled t={t} fps={fps} off={-2.7}><Collage x={1600} y={760} assets={assets} /></Cycled>
      </WrapLayer>
    </>
  );
}

export default function BFSNE27CYL_S85({ assets }) {
  const data = useJson(assets);
  if (!data) return null;
  return (
    <Stage W={W} H={H} background={C.dark_navy}>
      <FontProvider font={data.font}><Shot assets={assets} data={data} /></FontProvider>
    </Stage>
  );
}
