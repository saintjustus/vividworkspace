// BFSNE27CYL S87 OneDotSystem: brand-update concept 8 of 10 (Isaiah, 17 Dec 2026). Owner: A.
// The 2026 brand design system (guide BFS-26-68850 p8-9) explaining itself on the expo cylinder (4606x1728, 1:1,
// 24 s seamless loop). Each half of the cylinder is a slot that builds one guide layout in order: the One Dot
// appears, drags a plan line out that becomes the offset frame, the photo card's background extends up and
// uncovers line 2 of the headline (Y3) while line 1 drops onto the dot, the Builder Tab draws on the card edge,
// the Scroll Bar grows and leads into the content box and its CTA pill. Then the system hands off: the card
// background lowers, frame lines and boxes slide off with motion blur, and the next layout starts from its dot.
// Three layouts (8 s each), the two halves 4 s apart, so one half is always complete. Accent per layout:
// Digital Blue -> Safety Green -> Builder Red. Frame lines sit nearer than the photos (slow parallax drift).
// Dark Navy ground, nothing in the bottom 15 % (y > 1469), both edges are bare ground so x 0 = x W.
import React from "react";
import {
  C, EASE, env, rgba, abs, clamp, lerp, segment, useClock, useJson, FontProvider, Stage, WrapLayer, Move, MotionBlur,
  PhotoCard, PlanFrame, PlanRoute, Headline, headlineMetrics, useMeasure, ContentBox, contentBoxHeight, BuilderTab, Chip, PlanGrid,
} from "../lib/bfs.jsx";

const SRC = "D:/MotionPipeline/brandupdate/src";
export const meta = {
  job: "BFSNE27CYL",
  shot: "S87",
  name: "OneDotSystem",
  owner: "A",
  title: "Brand update concept 8: the One Dot builds each guide layout (frame, tab, scroll bar, box) and hands off",
  design: { width: 4606, height: 1728 },
  fps: 30,
  seconds: 24,
  seed: 1787,
  checkpoints: [0, 1.5, 3, 4.5, 6, 7.2, 8.4, 10, 12, 14.5, 16, 19, 21.5, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    crane: { src: `${SRC}/foyer_crane.jpg`, screenPx: 1300 },
    men: { src: `${SRC}/guide_p10_x265.png`, screenPx: 1300 },
    menCut: { src: `${SRC}/guide_p10_x260.png`, screenPx: 1300 },
    level: { src: `${SRC}/guide_p12_x85.png`, screenPx: 1190 },
  },
};

const W = 4606, H = 1728, HW = W / 2, LOOP = 24, SLOT = 8;
// slot layout (local px inside one 2303-wide half)
const CARD = { x: 330, y: 400, w: 1150, h: 840 };

const LAYOUTS = [
  {
    l1: "BUILT FOR HOW", l2: "YOU BUILD", tm: true, accent: C.digital_blue, cta: C.safety_green, ctaText: C.dark_navy,
    photo: "crane", iw: 4200, ih: 4570, focus: [0.5, 0.3], tab: "Components",
    title: [["No One Way ", "regular"], ["to Build", "bold"]],
    body: ["We bring together products, services, digital", "tools, local expertise, and national scale."],
  },
  {
    l1: "YOUR NAME GOES ON", l2: "EVERY DETAIL.", accent: C.safety_green, cta: C.safety_green, ctaText: C.dark_navy,
    photo: "men", cut: "menCut", iw: 1487, ih: 1481, focus: [0.55, 0.32], pop: ["top"], tab: "Custom Homebuilders",
    title: [["Built for How ", "regular"], ["You Build", "bold"]],
    body: ["Custom products, fabrication and local specialists", "to help you deliver the details your reputation", "is built on."],
  },
  {
    l1: "EVERY DAY MATTERS", l2: "ON THE BUILD.", accent: C.builder_red, cta: C.builder_red, ctaText: C.limestone_white,
    photo: "level", iw: 1196, ih: 1191, focus: [0.5, 0.3], tab: "Production Builders",
    title: [["Built for How ", "regular"], ["You Build", "bold"]],
    body: ["Planning support, manufactured components", "and coordinated deliveries help make the day", "productive."],
  },
];

/** One half of the cylinder, building layout `L` at local time lt (0..8 s). part: "photo" | "lines". */
function Slot({ L, lt, part, assets, fps, t }) {
  const measure = useMeasure();
  const size1 = L.l1.length > 15 ? 84 : 96;
  const hm = headlineMetrics(measure, L.l1, L.l2, { size1, ratio: 1.4 });
  const hx = CARD.x + 60, hy = CARD.y - hm.y2 - hm.size2 * 0.72 * 0.2;
  // build
  const dotP = env(lt, 0.15, 0.6, EASE.drop);
  const routeP = env(lt, 0.45, 1.6, EASE.inOut);
  const frameP = env(lt, 1.2, 2.8, EASE.inOut);
  const rise = env(lt, 1.0, 2.9, EASE.reveal) * (1 - env(lt, 6.6, 7.6, EASE.inOut));   // background extends, then lowers
  const l1P = env(lt, 1.9, 2.8, EASE.drop);
  const tabP = env(lt, 2.8, 4.0);
  const barP = env(lt, 3.6, 4.4, EASE.drop);
  const boxP = env(lt, 4.0, 5.8, EASE.inOut);
  // hand-off: slide right with motion blur (lines further and faster: nearer)
  const out = (k, d = 0) => (tt) => [k * EASE.inOut(segment(tt, 6.5 + d, 7.7 + d)), 0];
  const fade = 1 - env(lt, 7.2, 7.9);
  const cardTop = CARD.y + CARD.h * (1 - rise);
  const boxW = 860, boxX = CARD.x + CARD.w - 260, boxY = CARD.y + 430;
  const boxH = contentBoxHeight(44, L.body.length);
  const dotX = hx, dotY = hy;
  if (part === "photo") {
    return (
      <Move pos={(tt) => out(700, 0.1)(tt)} t={lt} fps={fps} opacity={fade}>
        <PhotoCard {...CARD} src={assets[L.photo]} cut={L.cut && rise > 0.02 ? assets[L.cut] : undefined} pop={L.pop || []} popPad={360 * env(rise, 0.85, 1)} imgW={L.iw} imgH={L.ih} focus={L.focus} radius={24} reveal={rise} revealFrom="bottom">
          <div style={abs({ left: 0, top: 0, width: CARD.w, height: CARD.h * 0.4, background: `linear-gradient(${rgba(C.dark_navy, 0.55)}, ${rgba(C.dark_navy, 0)})` })} />
        </PhotoCard>
        <Headline x={hx} y={hy} l1={L.l1} l2={L.l2} size1={size1} c1={C.limestone_white} c2={C.limestone_white} dot={L.accent} tm={L.tm}
          p1={l1P} p2={1} pd={dotP} clip2={`inset(${Math.max(0, cardTop - hm.size2 * 0.72 * 0.3)}px 0 0 0)`} />
      </Move>
    );
  }
  return (
    <>
      <Move pos={out(1300, 0)} t={lt} fps={fps} opacity={fade}>
        {/* the dot drags a plan line down to the frame corner, then the frame draws on */}
        <PlanRoute points={[[dotX - 60, dotY + 20], [CARD.x - 60, dotY + 20], [CARD.x - 60, CARD.y + 60]]} p={routeP} color={L.accent} width={3} nodes={[2]} nodeSize={16} />
        <PlanFrame x={CARD.x - 60} y={CARD.y + 60} w={CARD.w} h={CARD.h - 30} p={frameP} color={L.accent} width={3} from="tl" nodes nodeSize={14} />
        <BuilderTab x={CARD.x - 132} y={CARD.y + 230} h={460} text={L.tab} size={30} color={C.limestone_white} line={C.limestone_white} p={tabP} />
      </Move>
      <Move pos={out(1000, 0.15)} t={lt} fps={fps} opacity={fade * env(lt, 3.9, 4.3)}>
        <ContentBox x={boxX} y={boxY} w={boxW} size={44} p={boxP} title={L.title} body={L.body} bar={L.accent} frame={L.accent}
          cta="bldr.com/Builders" ctaColor={L.cta} ctaText={L.ctaText} />
      </Move>
      {/* the Scroll Bar grows first, on the box's edge, and leads into it */}
      <Move pos={out(1000, 0.15)} t={lt} fps={fps} opacity={fade * (1 - env(lt, 4.1, 4.3))}>
        <div style={abs({ left: boxX - 7, top: boxY + 30 + 72 * (1 - barP) / 2, width: 14, height: 72 * barP, background: L.accent, borderRadius: 3 })} />
      </Move>
    </>
  );
}

function Shot({ assets }) {
  const { t, fps } = useClock();
  // slow parallax drift (cyclic over 8 s, so the loop and the slots line up): lines nearer than photos
  const drift = (amp) => (tt) => amp * Math.sin((2 * Math.PI * tt) / SLOT);
  const slots = [0, 1].map((k) => {
    const g = t + k * (SLOT / 2) + LOOP;                    // half B runs 4 s ahead
    const idx = (Math.floor(g / SLOT) + k) % LAYOUTS.length;
    return { k, L: LAYOUTS[idx], lt: g % SLOT, idx };
  });
  const half = (part) => slots.map(({ k, L, lt, idx }) => (
    <div key={`${k}-${idx}`} style={abs({ left: k * HW, top: 0, width: HW, height: H })}>
      <Slot L={L} lt={lt} part={part} assets={assets} fps={fps} t={t} />
    </div>
  ));
  return (
    <>
      <WrapLayer W={W} H={H} period={W} shift={drift(18)} t={t} fps={fps}>
        <PlanGrid W={W} H={H} step={W / 72} />
      </WrapLayer>
      <WrapLayer W={W} H={H} period={W} shift={drift(25)} t={t} fps={fps}>{half("photo")}</WrapLayer>
      <WrapLayer W={W} H={H} period={W} shift={drift(70)} t={t} fps={fps}>{half("lines")}</WrapLayer>
    </>
  );
}

export default function BFSNE27CYL_S87({ assets }) {
  const data = useJson(assets);
  if (!data) return null;
  return (
    <Stage W={W} H={H} background={C.dark_navy}>
      <FontProvider font={data.font}><Shot assets={assets} /></FontProvider>
    </Stage>
  );
}
