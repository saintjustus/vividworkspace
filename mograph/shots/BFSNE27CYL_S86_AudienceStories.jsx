// BFSNE27CYL S86 AudienceStories: brand-update concept 7 of 10 (Isaiah, 17 Dec 2026). Owner: A.
// The brand guide's four audience ads (BFS-26-68850 p10-13) in motion on the expo cylinder (4606x1728, 1:1,
// 24 s seamless loop). Each story is the guide's own photo + cut-out pair, placed with the PDF's image rects so
// they register exactly: the card's background rises (background-extend reveal, Y3) while the people are already
// there and pop out of the top edge; YOU-line 2 is uncovered by the rising edge; a Builder Tab names the
// audience, a see-through Builder Blue content box with Scroll Bar and CTA lands over the card's edge, and a
// product chip (the guide's own product photo + Graphite label) follows. Cut-outs break only the edges the guide
// breaks (Multi-Family right, Production left, Repair & Remodel right; Y2/N11). Two stories are up at a time, one
// per half (A shows 1-2-3-4, B shows 3-4-1-2, 6 s each); the story layer travels around the cylinder at 192 px/s
// over a plan-line layer at 96 px/s (parallax). Change-over is a push-through: the outgoing story slides on with
// motion blur while the next rises from depth. Photos are drawn at or below their native pixels (N2).
import React from "react";
import { Img } from "remotion";
import {
  C, EASE, env, rgba, abs, clamp, lerp, segment, useClock, useJson, FontProvider, Stage, WrapLayer, Move,
  PlanFrame, PlanRoute, Headline, headlineMetrics, useMeasure, ContentBox, SeeCard, contentBoxHeight, Chip, BuilderTab,
} from "../lib/bfs.jsx";

const SRC = "D:/MotionPipeline/brandupdate/src";
const g = (n) => `${SRC}/guide_${n}.png`;
export const meta = {
  job: "BFSNE27CYL",
  shot: "S86",
  name: "AudienceStories",
  owner: "A",
  title: "Brand update concept 7: the guide's four audience ads in motion, photo + cut-out pop, push-through change-overs",
  design: { width: 4606, height: 1728 },
  fps: 30,
  seconds: 24,
  seed: 1786,
  checkpoints: [0, 0.8, 2, 3.5, 5.6, 6.3, 8, 11.7, 14, 17.8, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    s1bg: { src: g("p10_x265"), screenPx: 1060 }, s1cut: { src: g("p10_x260"), screenPx: 1060 }, s1pc: { src: g("p10_x259"), screenPx: 550 }, s1pr: { src: g("p10_x254"), screenPx: 420 },
    s2bg: { src: g("p11_x64"), screenPx: 1090 }, s2cut: { src: g("p11_x68"), screenPx: 1050 }, s2pc: { src: g("p11_x72"), screenPx: 440 }, s2pr: { src: g("p11_x74"), screenPx: 420 },
    s3bg: { src: g("p12_x85"), screenPx: 1060 }, s3cut: { src: g("p12_x89"), screenPx: 1060 }, s3pc: { src: g("p12_x93"), screenPx: 520 }, s3pr: { src: g("p12_x95"), screenPx: 420 },
    s4bg: { src: g("p13_x110"), screenPx: 1080 }, s4cut: { src: g("p13_x114"), screenPx: 1080 }, s4pc: { src: g("p13_x120"), screenPx: 450 }, s4pr: { src: g("p13_x116"), screenPx: 420 },
  },
};

const W = 4606, H = 1728, P = 2303, T = 24, SLOT = 6;

// Image rects in PDF points [x0, y0, x1, y1] (page.get_image_rects), so the layers register exactly.
const STORIES = [
  { key: "s1", tab: "Custom Homebuilders", l1: "YOUR NAME GOES ON", l2: "EVERY DETAIL.", w1: "medium", ratio: 1.4, chip: "Custom Millwork", accent: C.safety_green,
    bg: [78, 159, 619, 697], cut: [78, 159, 619, 697], pc: [336, 533, 615, 695], pop: [],
    body: ["Custom products, fabrication and", "local specialists to help you deliver", "the details your reputation is built on."] },
  { key: "s2", tab: "Multi-Family Builders", l1: "ONE PROJECT.", l2: "NOT A HUNDRED ORDERS.", w1: "bold", ratio: 0.62, chip: "Trusses", accent: C.safety_green,
    bg: [-1, 168, 528, 679], cut: [262, 168, 544, 679], pc: [262, 469, 357, 679], pop: ["right"],
    body: ["Products, components and deliveries", "coordinated around your schedule,", "with a local team that understands", "how it all fits together."] },
  { key: "s3", tab: "Production Builders", l1: "EVERY DAY MATTERS", l2: "ON THE BUILD.", w1: "medium", ratio: 1.4, chip: "Manufacturing", accent: C.digital_blue,
    bg: [50, 131, 646, 725], cut: [23, 129, 646, 727], pc: [42, 379, 332, 633], pop: ["left"],
    body: ["Your crews have work to do. Planning", "support, manufactured components", "and coordinated deliveries help make", "the day productive."] },
  { key: "s4", tab: "Repair & Remodel", l1: "YOUR TIME BELONGS", l2: "ON THE JOB.", w1: "medium", ratio: 1.4, chip: "Lumber", accent: C.builder_red,
    bg: [-5, 161, 532, 680], cut: [-5, 161, 532, 680], pc: [375, 418, 564, 637], pop: ["right"],
    body: ["Get help finding the right products,", "working through takeoffs and", "arranging delivery. Spend your time", "on the work customers hire you to do."] },
];

// slot layout (px inside one half)
const CARD = { x: 330, y: 360, h: 1030 };
const BOX = { x: 1270, y: 600, w: 940, size: 52 };
const PROD = { x: 1560, y: 1080, w: 400, h: 225 };

function Story({ s, tau, assets }) {
  const measure = useMeasure();
  const k = CARD.h / (s.bg[3] - s.bg[1]);
  const ox = CARD.x - s.bg[0] * k, oy = CARD.y - s.bg[1] * k;
  const R = (r) => ({ left: ox + r[0] * k, top: oy + r[1] * k, width: (r[2] - r[0]) * k, height: (r[3] - r[1]) * k });
  const bg = R(s.bg), cut = R(s.cut), pc = R(s.pc);
  const rad = 28;
  // background-extend reveal: the card rises from below the shoulders while the people are already there
  const rev = env(tau, 0.0, 1.5, EASE.reveal);
  const cardTop = bg.top + bg.height * 0.3 * (1 - rev);   // starts just above the shoulders (Y3)
  const pop = (side) => (s.pop.includes(side) ? 600 : 0);
  // headline: line 2 straddles the card top
  const fit1 = 1450 / measure(s.l1, { weight: s.w1, size: 1 }), fit2 = 1650 / measure(s.l2, { weight: "bold", size: 1 }) / s.ratio;
  const size1 = Math.min(s.ratio < 1 ? 150 : 96, fit1, fit2);
  const hm = headlineMetrics(measure, s.l1, s.l2, { size1, ratio: s.ratio, w1: s.w1 });
  const hy = CARD.y - hm.y2 - hm.size2 * 0.72 * 0.3;
  const hx = CARD.x + 30;
  const boxH = contentBoxHeight(BOX.size, s.body.length);
  const cardRight = bg.left + bg.width;
  return (
    <>
      {/* offset plan frame behind the card */}
      <PlanFrame x={bg.left + 44} y={bg.top + 44} w={bg.width} h={bg.height - 30} p={env(tau, 0.8, 2.6)} color={C.digital_blue} width={3} nodes nodeSize={16} from="tr"
        bar={{ side: "right", at: 0.25, len: 160, color: s.accent, thick: 12 }} opacity={0.9} />
      {/* the card (background) */}
      <div style={abs({ left: 0, top: 0, width: P, height: H, clipPath: `inset(${cardTop}px ${P - cardRight}px ${H - bg.top - bg.height}px ${bg.left}px round ${rad}px)` })}>
        <Img src={assets[`${s.key}bg`]} style={abs({ ...bg, maxWidth: "none" })} />
        <div style={abs({ left: bg.left, top: bg.top, width: bg.width, height: bg.height * 0.3, background: `linear-gradient(${rgba(C.dark_navy, 0.5)}, ${rgba(C.dark_navy, 0)})` })} />
      </div>
      {/* the cut-out: visible above the rising card (pop top while it rises), and past the edges the guide breaks */}
      <div style={abs({ left: 0, top: 0, width: P, height: H,
        clipPath: `inset(${Math.max(0, cut.top - 10)}px ${P - cardRight - pop("right")}px ${H - bg.top - bg.height}px ${bg.left - pop("left")}px)` })}>
        <Img src={assets[`${s.key}cut`]} style={abs({ ...cut, maxWidth: "none" })} />
      </div>
      {/* headline (line 2 revealed by the rising card) */}
      <Headline x={hx} y={hy} l1={s.l1} l2={s.l2} size1={size1} ratio={s.ratio} w1={s.w1} c1={C.limestone_white} c2={C.limestone_white} dot={s.accent}
        p1={env(tau, 0.5, 1.3, EASE.drop)} p2={1} pd={env(tau, 0.25, 0.7, EASE.drop)}
        clip2={`inset(${Math.max(0, cardTop - hm.size2 * 0.72 * 0.35)}px 0 0 0)`} />
      {/* Builder Tab on the card's left edge */}
      <BuilderTab x={bg.left - 104} y={CARD.y + 230} h={500} text={s.tab} size={32} color={C.limestone_white} line={C.digital_blue} p={env(tau, 1.0, 2.0)} />
      {/* see-through content box over the card's right edge */}
      <div style={abs({ left: 0, top: 0, width: P, height: H, opacity: env(tau, 1.3, 1.7), transform: `translateY(${(1 - env(tau, 1.3, 2.3, EASE.drop)) * 160}px)` })}>
        <SeeCard x={BOX.x - 18} y={BOX.y - 18} w={BOX.w + 36} h={boxH + 36} tint={C.builder_blue} alpha={0.82} edge={C.digital_blue} radius={16} />
        <ContentBox x={BOX.x} y={BOX.y} w={BOX.w} size={BOX.size} p={env(tau, 1.5, 3.2, EASE.inOut)} bg="transparent" fg={C.limestone_white} bodyFg={C.limestone_white} frame={null}
          bar={s.accent} body={s.body} ctaColor={s.accent} ctaText={s.accent === C.builder_red ? C.limestone_white : C.dark_navy} />
      </div>
      {/* the guide's pop piece (hand / level / arm) over everything, as in the print layout */}
      <div style={abs({ left: 0, top: 0, width: P, height: H, clipPath: `inset(${cardTop}px 0 0 0)` })}>
        <Img src={assets[`${s.key}pc`]} style={abs({ ...pc, maxWidth: "none" })} />
      </div>
      {/* product chip */}
      <div style={abs({ left: 0, top: 0, width: P, height: H, opacity: env(tau, 2.2, 2.7), transform: `translateX(${(1 - env(tau, 2.2, 3.2, EASE.drop)) * 120}px)` })}>
        <PlanFrame x={PROD.x - 24} y={PROD.y + 24} w={PROD.w} h={PROD.h} p={env(tau, 2.4, 3.4)} color={C.digital_blue} width={2.5} from="bl" />
        <div style={abs({ left: PROD.x, top: PROD.y, width: PROD.w, height: PROD.h, overflow: "hidden", borderRadius: 12 })}>
          <Img src={assets[`${s.key}pr`]} style={abs({ left: 0, top: 0, width: PROD.w, height: PROD.h, objectFit: "cover" })} />
        </div>
        <Chip x={PROD.x + 20} y={PROD.y + PROD.h - 26} text={s.chip} size={34} />
      </div>
    </>
  );
}

/** One half: the story due at time t, with the change-over (outgoing slides on and blurs, incoming rises). */
function Slot({ t, fps, first, assets }) {
  const n = Math.floor(t / SLOT);
  const out = [];
  for (const m of [n - 1, n, n + 1]) {
    const tau = t - m * SLOT;
    if (tau < -0.25 || tau > SLOT + 0.05) continue;
    const s = STORIES[(((m + first) % 4) + 4) % 4];
    const enter = EASE.drop(segment(tau, -0.25, 1.0));
    const leave = segment(tau, SLOT - 1.0, SLOT);
    const pos = (tt) => { const ta = tt - m * SLOT; return [-1300 * EASE.glide(segment(ta, SLOT - 1.0, SLOT)), 140 * (1 - EASE.drop(segment(ta, -0.25, 1.0)))]; };
    const sc = lerp(0.86, 1, enter);
    out.push(
      <div key={m} style={abs({ left: 0, top: 0, width: P, height: H, opacity: clamp(enter * 1.6) * (1 - EASE.inOut(segment(leave, 0.5, 1))), transform: `scale(${sc})`, transformOrigin: `${CARD.x + 700}px ${CARD.y + 400}px` })}>
        <Move pos={pos} t={t} fps={fps}><Story s={s} tau={tau} assets={assets} /></Move>
      </div>
    );
  }
  return <div style={abs({ left: 0, top: 0, width: P, height: H, overflow: "hidden" })}>{out}</div>;
}

function Shot({ assets }) {
  const { t, fps } = useClock();
  const tt = ((t % T) + T) % T;
  return (
    <>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: C.dark_navy })} />
      <div style={abs({ left: 0, top: 0, width: W, height: H,
        backgroundImage: `linear-gradient(${rgba(C.digital_blue, 0.07)} 1.5px, transparent 1.5px), linear-gradient(90deg, ${rgba(C.digital_blue, 0.07)} 1.5px, transparent 1.5px)`,
        backgroundSize: `${W / 36}px ${W / 36}px, ${W / 36}px ${W / 36}px` })} />
      {/* mid: plan routes drifting at 96 px/s (one period per loop) */}
      <WrapLayer W={W} H={H} period={P} shift={(x) => (-P * x) / T} t={t} fps={fps}>
        <div style={abs({ left: 0, top: 0, width: P, height: H, opacity: 0.45 })}>
          <PlanRoute points={[[0, 1452], [760, 1452], [760, 1530], [1650, 1530], [1650, 1452], [P, 1452]]} color={C.digital_blue} width={3} nodes={[1, 2, 3, 4]} nodeSize={18} />
          <PlanRoute points={[[0, 70], [1180, 70], [1180, 150], [P, 150]]} color={C.accent_blue} width={3} nodes={[1, 2]} nodeSize={16} />
        </div>
      </WrapLayer>
      {/* near: the two story slots travelling around the cylinder (one circumference per loop, 192 px/s) */}
      <WrapLayer W={W} H={H} period={W} shift={(x) => (-W * x) / T} t={t} fps={fps}>
        <div style={abs({ left: 0, top: 0, width: P, height: H })}><Slot t={tt} fps={fps} first={0} assets={assets} /></div>
        <div style={abs({ left: P, top: 0, width: P, height: H })}><Slot t={tt} fps={fps} first={2} assets={assets} /></div>
      </WrapLayer>
    </>
  );
}

export default function BFSNE27CYL_S86({ assets }) {
  const data = useJson(assets);
  if (!data) return null;
  return (
    <Stage W={W} H={H} background={C.dark_navy}>
      <FontProvider font={data.font}><Shot assets={assets} /></FontProvider>
    </Stage>
  );
}
