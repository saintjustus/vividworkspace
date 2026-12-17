// BFSNE27CYL S88 EveryDayMatters: brand-update concept 9 of 10 (Isaiah, 17 Dec 2026). Owner: A.
// Kinetic type in depth on the expo cylinder (4606x1728, 1:1, 24 s seamless loop). Three bands scroll the same way
// at speeds set by their depth (parallax): far, a huge outline BUILT FOR HOW / YOU BUILD in Accent Blue that barely
// drifts; middle, a row of photo cards (crew, worker, trusses) with Graphite chips at 96 px/s, repeated twice
// around the cylinder (two-sided); near (192 px/s), EVERY DAY MATTERS / ON THE BUILD. in Bold between Digital Blue plan rules
// with square nodes at 192 px/s, plus see-through Builder Blue strips that cross over the photos so they read
// through. Motion blur comes from each band's own speed. Every band's shift over 24 s is a whole number of its
// periods, so x 0 = x W and frame 720 = frame 0. Dark Navy ground; nothing below y 1469.
import React, { useContext } from "react";
import {
  C, rgba, abs, useClock, useJson, FontProvider, Stage, WrapLayer, PhotoCard, Chip, OneDot, Type, layoutLine, PlanGrid,
} from "../lib/bfs.jsx";

export const meta = {
  job: "BFSNE27CYL",
  shot: "S88",
  name: "EveryDayMatters",
  owner: "A",
  title: "Brand update concept 9: kinetic type bands in parallax, photo cards between see-through strips",
  design: { width: 4606, height: 1728 },
  fps: 30,
  seconds: 24,
  seed: 1788,
  checkpoints: [0, 3, 6, 9, 12, 15, 18, 21, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    crew: { src: "clients:BFS/03_assets/cards/crew_photo.jpg", screenPx: 700 },
    worker: { src: "clients:BFS/03_assets/cards/worker_photo.jpg", screenPx: 700 },
    truss: { src: "D:/MotionPipeline/brandupdate/src/guide_p05_x17.png", screenPx: 700 },
  },
};

const W = 4606, H = 1728, HW = W / 2, LOOP = 24;

/** Outline type: the same Brother 1816 outlines as Type, stroked, no fill. (x, y) = cap-top-left. */
function OutlineType({ font, text, size, weight = "bold", tracking = -11, x, y, color = C.accent_blue, width = 3, opacity = 1 }) {
  const lay = layoutLine(font, text, { weight, size, tracking });
  const s = size / 1000, capH = 0.72 * size, pad = size * 0.3;
  return (
    <svg width={lay.width + pad * 2} height={size * 1.3 + pad} style={abs({ left: x - pad, top: y - pad, overflow: "visible", opacity })}
      viewBox={`${-pad} ${-pad} ${lay.width + pad * 2} ${size * 1.3 + pad}`}>
      {lay.glyphs.map((g, i) => (
        <path key={i} d={g.d} transform={`translate(${g.x * s} ${capH}) scale(${s} ${-s})`} fill="none" stroke={color}
          strokeWidth={(width + g.stroke * s * 0.5) / s} strokeLinejoin="miter" vectorEffect="none" />
      ))}
    </svg>
  );
}
/** Size at which a line is `target` px wide. */
const fit = (font, text, target, o = {}) => (1000 * target) / layoutLine(font, text, { size: 1000, ...o }).width;

function Shot({ assets, font }) {
  const { t, fps } = useClock();
  const shift = (periods, period) => (tt) => (periods * period * tt) / LOOP;
  const drift = (tt) => 26 * Math.sin((2 * Math.PI * tt) / LOOP);

  // ---- far: outline lockup, two-sided (period W/2)
  const s1 = fit(font, "BUILT FOR HOW", 1880, { tracking: -11 }), s2 = fit(font, "YOU BUILD", 1880, { tracking: -11 });
  const y1 = 80, y2 = y1 + s1 * 0.72 + 46;

  // ---- middle: photo cards, 3 per half
  const cards = [
    { k: "crew", iw: 2600, ih: 1733, chip: "Framing", focus: [0.5, 0.45] },
    { k: "truss", iw: 1029, ih: 872, chip: "Trusses", focus: [0.5, 0.5] },
    { k: "worker", iw: 2600, ih: 1733, chip: "Yard", focus: [0.45, 0.4] },
  ];
  const CW = 660, CH = 470, CY = 500, step = HW / 3;

  // ---- near: words + rules (period W)
  const fs = 228;
  const run1 = "EVERY DAY MATTERS", run2 = "ON THE BUILD.";
  const w1 = layoutLine(font, run1, { size: fs, tracking: -11 }).width, w2 = layoutLine(font, run2, { size: fs, tracking: -11 }).width;
  const gapW = (W - w1 - w2) / 2;                                   // even spacing around the cylinder
  const ty = 1090, rTop = ty - 44, rBot = ty + fs * 0.72 + 44;
  const nodes = Array.from({ length: 8 }, (_, i) => (i * W) / 8);

  return (
    <>
      <WrapLayer W={W} H={H} period={W} shift={(tt) => drift(tt) * 0.5} t={t} fps={fps}>
        <PlanGrid W={W} H={H} step={W / 72} />
      </WrapLayer>
      {/* far */}
      <WrapLayer W={W} H={H} period={HW} shift={drift} t={t} fps={fps}>
        <OutlineType font={font} text="BUILT FOR HOW" size={s1} x={210} y={y1} color={C.accent_blue} width={3} opacity={0.8} />
        <OutlineType font={font} text="YOU BUILD" size={s2} x={210} y={y2} color={C.accent_blue} width={3} opacity={0.8} />
      </WrapLayer>
      {/* middle: photo cards, three per half, two-sided (period W/2, 96 px/s) */}
      <WrapLayer W={W} H={H} period={HW} shift={shift(1, HW)} t={t} fps={fps}>
        {cards.map((c, i) => {
          const x = 80 + i * step + (i % 2 ? 40 : 0), y = CY + (i % 2 ? 70 : 0);
          return (
            <React.Fragment key={c.k}>
              <PhotoCard x={x} y={y} w={CW} h={CH} src={assets[c.k]} imgW={c.iw} imgH={c.ih} focus={c.focus} radius={20} />
              <Chip x={x + 22} y={y + CH - 70} text={c.chip} size={28} />
            </React.Fragment>
          );
        })}
      </WrapLayer>
      {/* near: see-through strips crossing the photos, rules, words */}
      <WrapLayer W={W} H={H} period={W} shift={shift(1, W)} t={t} fps={fps}>
        {[[200, 1500, 760], [2500, 1650, 690]].map(([x, w, y], i) => (
          <div key={i} style={abs({ left: x, top: y, width: w, height: 120, background: rgba(C.builder_blue, 0.62), borderTop: `3px solid ${C.digital_blue}`, borderBottom: `3px solid ${C.digital_blue}` })} />
        ))}
        <div style={abs({ left: 0, top: rTop, width: W, height: 3, background: C.digital_blue })} />
        <div style={abs({ left: 0, top: rBot, width: W, height: 3, background: rgba(C.digital_blue, 0.6) })} />
        {nodes.map((x, i) => <div key={i} style={abs({ left: x - 8, top: (i % 2 ? rBot : rTop) - 7, width: 16, height: 16, background: C.digital_blue })} />)}
        <OneDot x={gapW / 2} y={ty} capH={fs * 0.72} color={C.safety_green} />
        <Type text={run1} weight="bold" size={fs} tracking={-11} fill={C.limestone_white} x={gapW / 2} y={ty} />
        <Type text={run2} weight="bold" size={fs} tracking={-11} fill={C.safety_green} x={gapW / 2 + w1 + gapW} y={ty} />
      </WrapLayer>
    </>
  );
}

export default function BFSNE27CYL_S88({ assets }) {
  const data = useJson(assets);
  if (!data) return null;
  return (
    <Stage W={W} H={H} background={C.dark_navy}>
      <FontProvider font={data.font}><Shot assets={assets} font={data.font} /></FontProvider>
    </Stage>
  );
}
