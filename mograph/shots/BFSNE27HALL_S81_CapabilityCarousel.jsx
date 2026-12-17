// BFSNE27HALL S81 CapabilityCarousel: brand-update concept 2 of 10 (Isaiah, 17 Dec 2026). Owner: A.
// The BFS Capabilities photography (Denver + Salt Lake shoots, 8K originals) as rounded photo cards in two depth
// rows on a Dark Navy plan grid, drifting left to right with true parallax (the back row is farther, smaller,
// dimmer and slower). A see-through Builder Blue card carries EVERY DAY MATTERS / ON THE BUILD. with the One Dot;
// the rows pass behind it. Mid-shot "rack" (9-11.4 s): the front row glides one card on with motion blur while the
// back row moves half as far, then both settle back to the slow drift. A white content box (Scroll Bar + CTA) holds
// the South face. Exit: the rows accelerate off to the right (motion blur), the cards fold away, the dot goes last,
// so frame 0 and frame 599 are the same empty grid (loopable).
// Built 4032x1024, rendered natively at 12096x3072 (photos drawn at most 1700 master px; staged at 2400).
// Door zones (W x 1178-1582, S x 3154-3555, y 768-1024) carry nothing: every card ends above y 768.
import React from "react";
import {
  C, EASE, env, rgba, abs, clamp, lerp, segment, useClock, useJson, FontProvider, Stage, Scene, Layer, Move,
  PhotoCard, PlanFrame, Headline, headlineMetrics, useMeasure, ContentBox, SeeCard, Chip, PlanGrid, OneDot,
} from "../lib/bfs.jsx";

const PH = "clients:BFS/03_assets/photos_source";
const photo = (file) => ({ src: `${PH}/${file}.jpg`, maxPx: 2400, screenPx: 1700 });
export const meta = {
  job: "BFSNE27HALL",
  shot: "S81",
  name: "CapabilityCarousel",
  owner: "A",
  title: "Brand update concept 2: Capabilities photo cards in two parallax rows behind a see-through headline card",
  design: { width: 4032, height: 1024 },
  fps: 30,
  seconds: 20,
  seed: 1781,
  checkpoints: [0, 1.5, 3, 5, 8, 9.8, 10.6, 13, 16, 17.2, 18.4, 19.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    d001: photo("BFS_PHO_Denver_Capabilities 001"),
    d010: photo("BFS_PHO_Denver_Capabilities 010"),
    d017: photo("BFS_PHO_Denver_Capabilities 017"),
    d029: photo("BFS_PHO_Denver_Capabilities 029"),
    s002: photo("BFS_PHO_Salt_Lake_Capabilities 002"),
    s008: photo("BFS_PHO_Salt_Lake_Capabilities 008"),
    s011: photo("BFS_PHO_Salt_Lake_Capabilities 011"),
    s012: photo("BFS_PHO_Salt_Lake_Capabilities 012"),
    s018: photo("BFS_PHO_Salt_Lake_Capabilities 018"),
    s019: photo("BFS_PHO_Salt_Lake_Capabilities 019"),
    s027: photo("BFS_PHO_Salt_Lake_Capabilities 027"),
  },
};

const W = 4032, H = 1024;
// photo aspect (original px; only the ratio matters), chip text (honest to the picture), focus point
const P = {
  d001: { w: 8256, h: 6192, chip: "Delivery", focus: [0.55, 0.6] },
  d010: { w: 8256, h: 5504, chip: "Local Teams", focus: [0.42, 0.45] },
  d017: { w: 8256, h: 5504, chip: "Distribution", focus: [0.4, 0.6] },
  d029: { w: 5464, h: 3640, chip: "Lumber Yards", focus: [0.5, 0.5] },
  s002: { w: 8256, h: 5504, chip: "Delivery", focus: [0.45, 0.6] },
  s008: { w: 3200, h: 2133, chip: "Install", focus: [0.55, 0.4] },
  s011: { w: 5464, h: 3640, chip: "Lumber", focus: [0.5, 0.6] },
  s012: { w: 5356, h: 3568, chip: "Framing", focus: [0.55, 0.5] },
  s018: { w: 5464, h: 3640, chip: "Trusses", focus: [0.5, 0.45] },
  s019: { w: 5269, h: 3510, chip: "Components", focus: [0.5, 0.45] },
  s027: { w: 8256, h: 5504, chip: "Lumber", focus: [0.5, 0.65] },
};
// rows: card size, spacing, y, order (neighbours differ; the two rows don't line up)
const FRONT = { w: 560, h: 340, gap: 110, y: 410, order: ["s008", "d001", "s018", "d010", "s011", "s019", "d017", "s012", "s002", "s027"] };
const BACK = { w: 470, h: 320, gap: 80, y: 120, order: ["s012", "d029", "s019", "s027", "d017", "s002", "s018", "d010", "s011", "d001"] };
const HEAD = { x: 230, y: 170, w: 1010, h: 330 };
const BOX = { x: 2830, y: 560, w: 940 };

function Row({ row, assets, x0, dim = 0, frames = [], chipSize = 26 }) {
  const step = row.w + row.gap;
  return row.order.map((k, i) => {
    const p = P[k], x = x0 + i * step;
    if (x > W + 200 || x + row.w < -200) return null;
    return (
      <React.Fragment key={i}>
        {frames.includes(i) && <PlanFrame x={x - 26} y={row.y + 26} w={row.w} h={row.h} color={C.digital_blue} width={2.5} nodes nodeSize={12} />}
        <PhotoCard x={x} y={row.y} w={row.w} h={row.h} src={assets[k]} imgW={p.w} imgH={p.h} focus={p.focus} radius={20}>
          {dim > 0 && <div style={abs({ left: 0, top: 0, width: row.w, height: row.h, background: rgba(C.dark_navy, dim) })} />}
        </PhotoCard>
        <Chip x={x + 20} y={row.y + row.h - chipSize * 1.55 - 18} text={p.chip} size={chipSize} opacity={1 - dim * 0.6} />
      </React.Fragment>
    );
  });
}

function Shot({ assets }) {
  const { t, fps } = useClock();
  const measure = useMeasure();
  const cam = (tt) => ({ x: lerp(-30, 30, EASE.glide(segment(tt, 0, 20))), y: 0, z: lerp(0, 40, EASE.glide(segment(tt, 0, 17))) });

  // row offsets: enter from the left, slow drift, one rack, accelerate off to the right
  const rack = (tt) => EASE.inOut(segment(tt, 9.0, 11.4));
  const exit = (tt) => { const u = segment(tt, 16.2, 19.4); return u * u * (3 - 2 * u) * u; };
  const frontX = (tt) => lerp(-1100, 0, EASE.drop(segment(tt, 0.6, 3.6))) + 48 * tt + (FRONT.w + FRONT.gap) * rack(tt) + 5200 * exit(tt);
  const backX = (tt) => lerp(-700, 0, EASE.drop(segment(tt, 1.0, 4.2))) + 24 * tt + 0.5 * (BACK.w + BACK.gap) * rack(tt) + 3600 * exit(tt);
  // start each row so its third card sits at the left edge once settled
  const F0 = -2 * (FRONT.w + FRONT.gap) + 40, B0 = -3 * (BACK.w + BACK.gap) + 140;

  const hm = headlineMetrics(measure, "EVERY DAY MATTERS", "ON THE BUILD.", { size1: 74, ratio: 1.4 });
  const headIn = env(t, 0.9, 2.4, EASE.inOut), headOut = env(t, 16.6, 18.2, EASE.inOut);
  const headW = HEAD.w * headIn * (1 - headOut);
  const boxIn = env(t, 5.2, 7.6, EASE.inOut), boxOut = env(t, 16.4, 17.8, EASE.inOut);
  const dotP = env(t, 0.2, 0.8, EASE.drop) * (1 - env(t, 18.6, 19.5, EASE.inOut));

  return (
    <Scene W={W} H={H} cam={cam} t={t} fps={fps} D={2400}>
      <Layer z={-700} blur={false}>
        <div style={abs({ left: -800, top: -400, width: W + 1600, height: H + 800, background: C.dark_navy })}>
          <div style={abs({ left: 0, top: 0, width: W + 1600, height: H + 800, opacity: env(t, 0, 1.2) * (1 - env(t, 19.0, 19.9)) })}>
            <PlanGrid W={W + 1600} H={H + 800} step={64} />
          </div>
        </div>
      </Layer>

      {/* back row: farther, smaller, dimmer, half speed */}
      <Layer z={-260}>
        <Move pos={(tt) => [backX(tt), 0]} t={t} fps={fps} opacity={env(t, 1.0, 2.8) * (1 - env(t, 17.6, 19.3))}>
          <Row row={BACK} assets={assets} x0={B0} dim={0.42} chipSize={24} />
        </Move>
      </Layer>

      {/* front row */}
      <Layer z={0}>
        <Move pos={(tt) => [frontX(tt), 0]} t={t} fps={fps} opacity={env(t, 0.5, 2.0) * (1 - env(t, 18.2, 19.6))}>
          <Row row={FRONT} assets={assets} x0={F0} frames={[1, 4, 7]} />
        </Move>
      </Layer>

      {/* see-through headline card: the rows pass behind it */}
      <Layer z={140}>
        {headW > 2 && (
          <>
            <PlanFrame x={HEAD.x + 34} y={HEAD.y - 34} w={HEAD.w} h={HEAD.h} p={env(t, 1.4, 3.2) * (1 - env(t, 16.4, 17.6))} color={C.digital_blue} width={3} nodes nodeSize={14} from="tl"
              bar={{ side: "top", at: 0.82, len: 150, color: C.digital_blue, thick: 12 }} />
            <div style={abs({ left: HEAD.x, top: HEAD.y, width: headW, height: HEAD.h, overflow: "hidden" })}>
              <SeeCard x={0} y={0} w={HEAD.w} h={HEAD.h} tint={C.builder_blue} alpha={0.74} edge={C.digital_blue} radius={18} />
              <Headline x={90} y={(HEAD.h - hm.h) / 2} l1="EVERY DAY MATTERS" l2="ON THE BUILD." size1={74} c1={C.digital_blue} c2={C.limestone_white} dot={null}
                p1={env(t, 1.8, 3.0, EASE.drop) * (1 - headOut)} p2={env(t, 2.2, 3.6, EASE.drop)} />
            </div>
          </>
        )}
        <OneDot x={HEAD.x + 90} y={HEAD.y + (HEAD.h - hm.h) / 2} capH={74 * 0.72} color={C.safety_green} p={dotP} />
      </Layer>

      {/* South: white content box (guide p11 copy), lands from below, leaves the same way */}
      <Layer z={100}>
        <Move pos={(tt) => [0, lerp(520, 0, EASE.drop(segment(tt, 5.2, 7.4))) + 620 * EASE.inOut(segment(tt, 16.4, 17.8))]} t={t} fps={fps} opacity={boxIn * (1 - boxOut)}>
          <ContentBox x={BOX.x} y={BOX.y - 330} w={BOX.w} size={44} p={env(t, 5.6, 8.2)} frame={C.digital_blue}
            title={[["Built for How ", "regular"], ["You Build", "bold"]]} bar={C.safety_green}
            body={["Products, components and deliveries coordinated", "around your schedule, with a local team that", "understands how it all fits together."]}
            ctaColor={C.safety_green} ctaText={C.dark_navy} />
        </Move>
      </Layer>
    </Scene>
  );
}

export default function BFSNE27HALL_S81({ assets }) {
  const data = useJson(assets);
  if (!data) return null;
  return (
    <Stage W={W} H={H} background={C.dark_navy}>
      <FontProvider font={data.font}><Shot assets={assets} /></FontProvider>
    </Stage>
  );
}
