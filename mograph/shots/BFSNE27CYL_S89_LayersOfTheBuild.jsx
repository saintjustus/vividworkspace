// BFSNE27CYL S89 LayersOfTheBuild: brand-update concept 10 of 10 (Isaiah, 17 Dec 2026). Owner: A.
// The build in depth on the expo cylinder (4606x1728, 1:1, 24 s seamless loop): five stages (1 Lumber & Delivery,
// 2 Trusses, 3 Components, 4 Framing, 5 Finished Homes), each a photo card standing in front of a see-through
// Builder Blue plan sheet (frames, walls and square nodes only: no self-drawing illustration, N6). The stage row
// scrolls around the cylinder at 192 px/s; a back row of fainter plan sheets at 96 px/s and a plan grid behind
// it give the parallax. As a stage passes the middle of either half it comes forward (lifts, grows ~18 %,
// brightens) and its step chip lights up. ONE PROJECT. / NOT A HUNDRED ORDERS. holds over both halves.
// Each layer's shift over 24 s is a whole number of periods: x 0 = x W and frame 720 = frame 0. Dark Navy ground;
// nothing below y 1469.
import React from "react";
import {
  C, EASE, rgba, abs, clamp, lerp, useClock, useJson, FontProvider, Stage, WrapLayer, Move, PhotoCard, SeeCard, Chip, Type, Headline, PlanGrid,
} from "../lib/bfs.jsx";

const SRC = "D:/MotionPipeline/brandupdate/src";
export const meta = {
  job: "BFSNE27CYL",
  shot: "S89",
  name: "LayersOfTheBuild",
  owner: "A",
  title: "Brand update concept 10: five build stages on see-through plan sheets, in parallax depth",
  design: { width: 4606, height: 1728 },
  fps: 30,
  seconds: 24,
  seed: 1789,
  checkpoints: [0, 2.4, 4.8, 7.2, 9.6, 12, 14.4, 16.8, 19.2, 21.6, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    truck: { src: `${SRC}/foyer_truck.jpg`, maxPx: 3000, screenPx: 1500 },
    truss: { src: `${SRC}/guide_p05_x17.png`, screenPx: 900 },
    crane: { src: `${SRC}/foyer_crane.jpg`, maxPx: 2400, screenPx: 1200 },
    crew: { src: "clients:BFS/03_assets/cards/crew_photo.jpg", screenPx: 1300 },
    house: { src: `${SRC}/foyer_house.jpg`, maxPx: 2400, screenPx: 1100 },
  },
};

const W = 4606, H = 1728, HW = W / 2, LOOP = 24;
const STAGES = [
  { k: "truck", iw: 3000, ih: 1500, focus: [0.5, 0.55], label: "Lumber & Delivery", plan: 0 },
  { k: "truss", iw: 1029, ih: 872, focus: [0.5, 0.5], label: "Trusses", plan: 1 },
  { k: "crane", iw: 2206, ih: 2400, focus: [0.5, 0.3], label: "Components", plan: 2 },
  { k: "crew", iw: 2600, ih: 1733, focus: [0.5, 0.45], label: "Framing", plan: 0 },
  { k: "house", iw: 2400, ih: 2195, focus: [0.45, 0.55], label: "Finished Homes", plan: 1 },
];
const SP = W / STAGES.length;                   // 921.2 px between stages
const PW = 640, PH = 460, CY = 860;             // photo card size and centre y

/** Simple floor-plan linework in a w x h sheet: outer wall, a few interior walls, square nodes at joints. */
function PlanLines({ w, h, v = 0, color = C.digital_blue, width = 2.5, node = 12 }) {
  const m = 0.12;
  const X = (u) => w * (m + (1 - 2 * m) * u), Y = (u) => h * (m + (1 - 2 * m) * u);
  const sets = [
    [[0, 0.45, 0.55, 0.45], [0.55, 0, 0.55, 1], [0.55, 0.7, 1, 0.7], [0.25, 0.45, 0.25, 1]],
    [[0.35, 0, 0.35, 1], [0.35, 0.5, 1, 0.5], [0.7, 0.5, 0.7, 1], [0, 0.62, 0.35, 0.62]],
    [[0, 0.33, 1, 0.33], [0.45, 0.33, 0.45, 1], [0.75, 0, 0.75, 0.33], [0.45, 0.7, 1, 0.7]],
  ][v % 3];
  const pts = [[0, 0], [1, 0], [1, 1], [0, 1], ...sets.flatMap(([a, b, c, d]) => [[a, b], [c, d]])];
  return (
    <>
      <svg width={w} height={h} style={abs({ left: 0, top: 0, overflow: "visible" })}>
        <rect x={X(0)} y={Y(0)} width={X(1) - X(0)} height={Y(1) - Y(0)} fill="none" stroke={color} strokeWidth={width * 1.6} />
        {sets.map(([a, b, c, d], i) => <line key={i} x1={X(a)} y1={Y(b)} x2={X(c)} y2={Y(d)} stroke={color} strokeWidth={width} />)}
      </svg>
      {pts.map(([a, b], i) => <div key={i} style={abs({ left: X(a) - node / 2, top: Y(b) - node / 2, width: node, height: node, background: color })} />)}
    </>
  );
}

function Shot({ assets }) {
  const { t, fps } = useClock();
  const shift = (periods, period) => (tt) => (periods * period * tt) / LOOP;
  const rowShift = shift(1, W);
  // how far forward a stage is: peaks as its centre passes the middle of either half (1151 or 3454)
  const forward = (tt, i) => {
    const sx = (((i + 0.5) * SP + rowShift(tt)) % W + W) % W;
    const d = Math.min(Math.abs(sx - HW / 2), Math.abs(sx - HW * 1.5));
    return EASE.inOut(clamp(1 - d / 520));
  };
  return (
    <>
      {/* far: plan grid (96 px/s) */}
      <WrapLayer W={W} H={H} period={W} shift={shift(0.5, W)} t={t} fps={fps}>
        <PlanGrid W={W} H={H} step={W / 72} />
      </WrapLayer>
      {/* back row: faint see-through plan sheets, two-sided (period W/2, 96 px/s) */}
      <WrapLayer W={W} H={H} period={HW} shift={shift(1, HW)} t={t} fps={fps} opacity={0.75}>
        {[0, 1, 2, 3].map((i) => {
          const x = 60 + i * (HW / 4), y = i % 2 ? 470 : 1010, w = 440, h = 300;
          return (
            <SeeCard key={i} x={x} y={y} w={w} h={h} tint={C.builder_blue} alpha={0.32} edge={C.accent_blue} edgeW={2} radius={10}>
              <PlanLines w={w} h={h} v={i} color={rgba(C.digital_blue, 0.55)} width={2} node={9} />
            </SeeCard>
          );
        })}
      </WrapLayer>
      {/* stage row (192 px/s) */}
      <WrapLayer W={W} H={H} period={W} shift={rowShift} t={t} fps={fps}>
        {STAGES.map((s, i) => {
          const f = forward(t, i), cx = (i + 0.5) * SP;
          const k = 1 + 0.18 * f, kp = 1 + 0.07 * f;
          const pw = PW * k, ph = PH * k;
          const sw = 780 * kp, sh = 580 * kp;
          return (
            <Move key={s.k} pos={(tt) => [0, -40 * forward(tt, i)]} t={t} fps={fps}>
              <SeeCard x={cx - sw / 2 - 70} y={CY - sh / 2 - 70} w={sw} h={sh} tint={C.builder_blue} alpha={0.5 + 0.15 * f} edge={C.digital_blue} edgeW={2} radius={12}>
                <PlanLines w={sw} h={sh} v={s.plan} color={rgba(C.digital_blue, 0.7 + 0.3 * f)} />
              </SeeCard>
              <PhotoCard x={cx - pw / 2} y={CY - ph / 2} w={pw} h={ph} src={assets[s.k]} imgW={s.iw} imgH={s.ih} focus={s.focus} radius={20} shadow>
                <div style={abs({ left: 0, top: 0, width: pw, height: ph, background: rgba(C.dark_navy, 0.38 * (1 - f)) })} />
              </PhotoCard>
              {/* step chip: number box + label */}
              <div style={abs({ left: cx - pw / 2, top: CY + ph / 2 + 22, width: 64, height: 64, background: f > 0.5 ? C.safety_green : C.graphite, borderRadius: 8 })}>
                <Type text={String(i + 1)} weight="regular" size={44} fill={f > 0.5 ? C.dark_navy : C.limestone_white} x={32} y={(64 - 44 * 0.72) / 2} align="center" />
              </div>
              <Chip x={cx - pw / 2 + 78} y={CY + ph / 2 + 22} text={s.label} size={36} padX={0.55} />
            </Move>
          );
        })}
      </WrapLayer>
      {/* headline on each half (static) */}
      {[HW / 2, HW * 1.5].map((x) => (
        <Headline key={x} x={x} y={92} l1="ONE PROJECT." l2="NOT A HUNDRED ORDERS." w1="bold" size1={128} ratio={0.62} align="center"
          c1={C.limestone_white} c2={C.digital_blue} dot={C.safety_green} shadow2={false} track1={-11} />
      ))}
    </>
  );
}

export default function BFSNE27CYL_S89({ assets }) {
  const data = useJson(assets);
  if (!data) return null;
  return (
    <Stage W={W} H={H} background={C.dark_navy}>
      <FontProvider font={data.font}><Shot assets={assets} /></FontProvider>
    </Stage>
  );
}
