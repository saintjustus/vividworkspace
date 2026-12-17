// BFSNE27HALL S82 EvolvesSoDoWe: brand-update concept 3 of 10 (Isaiah, 17 Dec 2026). Owner: A.
// The client's own Capabilities_Motion comp (BFS-National_Event_2027-Capabilities_Motion.jpg, hallway-shaped)
// brought to life: Dark Navy with a subtle plan grid; a see-through Builder Blue box with the One Dot and a Scroll
// Bar says THE WAY YOU BUILD / EVOLVES,; orthogonal Digital Blue plan routes (square nodes) grow out of it and
// connect five capability cards (photo under a Builder Blue tint that clears as each card arrives, offset frame,
// Limestone chip: PREFAB, TRUSSES, DIGITAL TOOLS, DELIVERY, COMPONENTS); the last route lands on SO DO WE.
// Limestone blocks then run the routes, accelerating (Y12). Three depth planes under a slow camera pan from West
// to South: the grid far, the network (routes + cards + boxes, kept on one plane so routes meet their cards),
// and near outline squares that drift fastest. Card entrances slide along their route with motion blur.
// Exit: routes undraw, cards slide away, boxes close inward to the dot, the grid fades: frame 599 = frame 0.
// Built 4032x1024, rendered natively at 12096x3072. Door zones (W x 1178-1582, S x 3154-3555, y >= 768) clear.
import React from "react";
import {
  C, EASE, env, rgba, abs, clamp, lerp, segment, useClock, useJson, FontProvider, Stage, Scene, Layer, Move,
  PhotoCard, PlanFrame, PlanRoute, routeAt, Headline, headlineMetrics, useMeasure, SeeCard, Chip, PlanGrid, OneDot, ScrollBar, Type,
} from "../lib/bfs.jsx";

const PH = "clients:BFS/03_assets/photos_source";
export const meta = {
  job: "BFSNE27HALL",
  shot: "S82",
  name: "EvolvesSoDoWe",
  owner: "A",
  title: "Brand update concept 3: Capabilities_Motion comp in motion, plan-route network linking see-through capability cards",
  design: { width: 4032, height: 1024 },
  fps: 30,
  seconds: 20,
  seed: 1782,
  checkpoints: [0, 1.5, 3, 4.5, 6.5, 8.5, 10.5, 12.5, 14.5, 16.8, 18.2, 19.3, 19.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    prefab: { src: `${PH}/BFS_PHO_Salt_Lake_Capabilities 008.jpg`, maxPx: 2400, screenPx: 1700 },
    trusses: { src: `${PH}/BFS_PHO_Salt_Lake_Capabilities 018.jpg`, maxPx: 2400, screenPx: 1700 },
    digital: { src: "D:/MotionPipeline/brandupdate/src/guide_p16_x217.png", screenPx: 1400 },
    delivery: { src: `${PH}/BFS_PHO_Salt_Lake_Capabilities 002.jpg`, maxPx: 2400, screenPx: 1700 },
    components: { src: `${PH}/BFS_PHO_Salt_Lake_Capabilities 019.jpg`, maxPx: 2400, screenPx: 1700 },
  },
};

const W = 4032, H = 1024;
// network plane (design px). `in` = entrance window, `from` = entrance offset (slides along its route)
const CARDS = [
  { k: "prefab", chip: "PREFAB", x: 260, y: 500, w: 560, h: 250, img: [3200, 2133], focus: [0.55, 0.45], in: [3.3, 4.7], from: [0, 360] },
  { k: "trusses", chip: "TRUSSES", x: 1310, y: 110, w: 540, h: 320, img: [5464, 3640], focus: [0.5, 0.5], in: [3.5, 4.9], from: [-520, 0] },
  { k: "digital", chip: "DIGITAL TOOLS", x: 1940, y: 450, w: 430, h: 280, img: [1481, 1475], focus: [0.5, 0.42], in: [5.6, 7.0], from: [-480, 0] },
  { k: "delivery", chip: "DELIVERY", x: 2590, y: 110, w: 560, h: 320, img: [8256, 5504], focus: [0.4, 0.6], in: [7.2, 8.6], from: [-480, 0] },
  { k: "components", chip: "COMPONENTS", x: 3330, y: 90, w: 500, h: 300, img: [5269, 3510], focus: [0.5, 0.45], in: [8.6, 10.0], from: [-420, 0] },
];
const ROUTES = [
  { pts: [[1120, 255], [1310, 255]], draw: [2.6, 3.6] },                                   // box 1 -> trusses
  { pts: [[480, 410], [480, 500]], draw: [2.8, 3.5] },                                     // box 1 -> prefab
  { pts: [[1580, 430], [1580, 590], [1940, 590]], draw: [4.6, 5.9] },                      // trusses -> digital tools
  { pts: [[2370, 520], [2485, 520], [2485, 270], [2590, 270]], draw: [6.3, 7.5] },         // digital tools -> delivery
  { pts: [[3150, 240], [3330, 240]], draw: [8.1, 8.9] },                                   // delivery -> components
  { pts: [[2870, 430], [2870, 575], [3270, 575]], draw: [9.6, 10.8] },                     // delivery -> SO DO WE.
];
const BOX1 = { x: 190, y: 96 };
const BOX2 = { x: 3270, y: 480 };

function CapCard({ c, t, fps, assets, out }) {
  const p = env(t, c.in[0], c.in[1], EASE.drop);
  const tint = lerp(0.62, 0.16, env(t, c.in[1] - 0.2, c.in[1] + 1.2));
  const fp = env(t, c.in[0] + 0.5, c.in[1] + 0.9);
  const ch = 26 * 1.55;
  return (
    <Move pos={(tt) => { const q = EASE.drop(segment(tt, c.in[0], c.in[1])); const o = EASE.inOut(segment(tt, out, out + 1.3)); return [c.from[0] * (1 - q), c.from[1] * (1 - q) + 260 * o]; }}
      t={t} fps={fps} opacity={clamp(p * 2.5) * (1 - env(t, out + 0.3, out + 1.3))}>
      <PlanFrame x={c.x - 30} y={c.y - 30} w={c.w + 8} h={c.h + 8} p={fp} color={C.digital_blue} width={2.5} nodes nodeSize={13} from="tl" />
      <PhotoCard x={c.x} y={c.y} w={c.w} h={c.h} src={assets[c.k]} imgW={c.img[0]} imgH={c.img[1]} focus={c.focus} radius={16}>
        <div style={abs({ left: 0, top: 0, width: c.w, height: c.h, background: rgba(C.builder_blue, tint) })} />
      </PhotoCard>
      <Chip x={c.x - 30 + 18} y={c.y - 30 - ch / 2} text={c.chip} size={26} weight="bold" bg={C.limestone_white} fg={C.graphite} padX={0.6} opacity={env(t, c.in[1] - 0.3, c.in[1] + 0.4)} />
    </Move>
  );
}

// a see-through Builder Blue headline box with a Scroll Bar, an offset frame and the One Dot; closes inward (shut 0..1)
function HeadBox({ x, y, w, h, open, shut, frameP, dot, children }) {
  const k = clamp(open) * (1 - clamp(shut));
  const cw = w * k;
  return (
    <>
      <PlanFrame x={x + 24} y={y - 24} w={w} h={h} p={frameP} color={C.digital_blue} width={3} nodes nodeSize={14} from="tl" />
      {cw > 2 && (
        <div style={abs({ left: x + (w - cw) * 0, top: y, width: cw, height: h, overflow: "hidden" })}>
          <SeeCard x={0} y={0} w={w} h={h} tint={C.builder_blue} alpha={0.82} edge={null} radius={14} />
          {children}
        </div>
      )}
      <ScrollBar x={x} y={y + h * 0.22} len={h * 0.56} thick={16} color={C.digital_blue} p={k} />
      {dot}
    </>
  );
}

function Shot({ assets }) {
  const { t, fps } = useClock();
  const measure = useMeasure();
  const cam = (tt) => ({ x: lerp(-110, 110, EASE.glide(segment(tt, 0, 20))), y: 0, z: lerp(0, 36, EASE.glide(segment(tt, 0, 18))) });
  const OUT = 16.3;                                   // exit starts

  // box 1: THE WAY YOU BUILD / EVOLVES,
  const S1 = 88, hm = headlineMetrics(measure, "THE WAY YOU BUILD", "EVOLVES,", { size1: S1, ratio: 1.42 });
  const pad1 = 70, b1w = Math.max(hm.w1, hm.w2) + pad1 * 2, b1h = hm.h + 100;
  // routes that start on box 1 follow its measured size
  ROUTES[0].pts = [[BOX1.x + b1w, BOX1.y + b1h * 0.5], [1310, BOX1.y + b1h * 0.5]];
  ROUTES[1].pts = [[480, BOX1.y + b1h], [480, 500]];
  // box 2: SO DO WE.
  const S2 = 104, w2 = measure("SO DO WE.", { weight: "bold", size: S2, tracking: -11 }), b2w = w2 + 140, b2h = S2 * 0.72 + 96;
  const routeP = (r) => env(t, r.draw[0], r.draw[1], EASE.inOut) * (1 - env(t, OUT, OUT + 1.3, EASE.inOut));

  // blocks: one after another along the routes, entering fast and accelerating (u^3), from 11.8 s
  const blocks = [];
  ROUTES.forEach((r, i) => {
    for (let n = 0; n < 2; n++) {
      const a = 11.8 + i * 0.45 + n * 2.0, u = segment(t, a, a + 1.5);
      if (u > 0 && u < 1 && t < OUT) {
        const e = 0.18 + 0.82 * u * u * u, [bx, by] = routeAt(r.pts, e), [px, py] = routeAt(r.pts, clamp(e - 0.03));
        const horiz = Math.abs(bx - px) >= Math.abs(by - py);
        blocks.push(<div key={`${i}-${n}`} style={abs({ left: bx - (horiz ? 26 : 7), top: by - (horiz ? 7 : 26), width: horiz ? 52 : 14, height: horiz ? 14 : 52, background: C.limestone_white })} />);
      }
    }
  });

  // near-plane outline squares (drift fastest under the pan)
  const deco = [[700, 860, 150], [1950, 830, 110], [2720, 880, 130], [3640, 850, 90], [1200, 40, 70], [2350, 60, 60]];
  const decoP = env(t, 1.5, 4) * (1 - env(t, OUT + 1.2, OUT + 2.6));

  return (
    <Scene W={W} H={H} cam={cam} t={t} fps={fps} D={2400}>
      <Layer z={-700} blur={false}>
        <div style={abs({ left: -800, top: -400, width: W + 1600, height: H + 800, background: C.dark_navy })}>
          <div style={abs({ left: 0, top: 0, width: W + 1600, height: H + 800, opacity: env(t, 0, 1.4) * (1 - env(t, 19.0, 19.95)) })}>
            <PlanGrid W={W + 1600} H={H + 800} step={64} />
          </div>
        </div>
      </Layer>

      {/* network plane: routes, cards, headline boxes */}
      <Layer z={0}>
        {ROUTES.map((r, i) => <PlanRoute key={i} points={r.pts} p={routeP(r)} color={C.digital_blue} width={3} nodes={[0, r.pts.length - 1]} nodeSize={16} />)}
        {blocks}
        {CARDS.map((c, i) => <CapCard key={c.k} c={c} t={t} fps={fps} assets={assets} out={OUT + 0.3 + i * 0.22} />)}

        <HeadBox x={BOX1.x} y={BOX1.y} w={b1w} h={b1h} open={env(t, 0.6, 2.0, EASE.inOut)} shut={env(t, OUT + 1.4, OUT + 2.6, EASE.inOut)} frameP={env(t, 1.0, 2.8) * (1 - env(t, OUT + 0.6, OUT + 1.8))}
          dot={<OneDot x={BOX1.x + pad1} y={BOX1.y + 50} capH={S1 * 0.72} color={C.digital_blue} p={env(t, 0.2, 0.8, EASE.drop) * (1 - env(t, 18.8, 19.5))} />}>
          <Headline x={pad1} y={50} l1="THE WAY YOU BUILD" l2="EVOLVES," size1={S1} ratio={1.42} c1={C.limestone_white} c2={C.limestone_white} dot={null}
            p1={env(t, 1.3, 2.4, EASE.drop)} p2={env(t, 1.8, 3.0, EASE.drop)} shadow2={false} />
        </HeadBox>

        <Move pos={(tt) => [-620 * (1 - EASE.drop(segment(tt, 10.4, 11.8))), 0]} t={t} fps={fps} opacity={env(t, 10.4, 10.9)}>
          <HeadBox x={BOX2.x} y={BOX2.y} w={b2w} h={b2h} open={env(t, 10.6, 11.6, EASE.inOut)} shut={env(t, OUT + 1.2, OUT + 2.4, EASE.inOut)} frameP={env(t, 11.0, 12.4) * (1 - env(t, OUT + 0.4, OUT + 1.6))}
            dot={<OneDot x={BOX2.x + 70} y={BOX2.y + 48} capH={S2 * 0.72 * 0.7} color={C.digital_blue} p={env(t, 11.2, 11.7, EASE.drop) * (1 - env(t, 18.6, 19.3))} />}>
            <div style={abs({ left: 0, top: 0, width: "100%", height: "100%", opacity: env(t, 11.1, 12.0), transform: `translateY(${(1 - env(t, 11.1, 12.2, EASE.drop)) * 60}px)` })}>
              <Type text="SO DO WE." weight="bold" size={S2} tracking={-11} fill={C.limestone_white} x={70} y={48} />
            </div>
          </HeadBox>
        </Move>
      </Layer>

      {/* near plane: outline squares with nodes */}
      <Layer z={240}>
        {deco.map(([x, y, s], i) => (
          <div key={i} style={abs({ left: x, top: y, width: s, height: s, border: `2px solid ${rgba(C.digital_blue, 0.45)}`, opacity: decoP, transform: `translateY(${(1 - env(t, 1.5 + i * 0.3, 3.5 + i * 0.3, EASE.drop)) * 80}px)` })}>
            <div style={abs({ left: -6, top: -6, width: 10, height: 10, background: rgba(C.digital_blue, 0.7) })} />
          </div>
        ))}
      </Layer>
    </Scene>
  );
}

export default function BFSNE27HALL_S82({ assets }) {
  const data = useJson(assets);
  if (!data) return null;
  return (
    <Stage W={W} H={H} background={C.dark_navy}>
      <FontProvider font={data.font}><Shot assets={assets} /></FontProvider>
    </Stage>
  );
}
