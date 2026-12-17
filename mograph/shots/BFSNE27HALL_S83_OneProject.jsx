// BFSNE27HALL S83 OneProject: brand-update concept 4 of 10 (Isaiah, 17 Dec 2026). Owner: A.
// Guide p11 "ONE PROJECT. / NOT A HUNDRED ORDERS." in motion on the hallway canvas (West 0-2432 + South
// 2432-4032, built 4032x1024, rendered natively at 12096x3072). Limestone ground. Dozens of small see-through
// "order" cards (thin Digital Blue frames, faint Builder Blue fills, a few product chips) stream in from the left at
// three parallax depths, motion-blurred while fast, and settle across the wall. Then they converge, grow and align
// into ONE project card (crew raising a wall), leaving two offset plan frames as the stack. The card's background
// rises and uncovers NOT A HUNDRED ORDERS. (Y3) under ONE PROJECT., then the Builder Tab, a Trusses product chip
// and the content box land. Slow parallax camera; the exit glides everything off toward the South face (the walking
// direction) with motion blur, back to empty Limestone for the loop.
// Door zones (W x 1178-1582, S x 3154-3555, y 768-1024) carry nothing important.
import React from "react";
import {
  C, EASE, env, rgba, abs, clamp, lerp, segment, useClock, useJson, FontProvider, Stage, Scene, Layer, Move,
  PhotoCard, PlanFrame, SeeCard, Chip, BuilderTab, ContentBox, Logo, Type, OneDot, useMeasure,
} from "../lib/bfs.jsx";
import { rng } from "../lib/math.js";

const PHOTOS = "clients:BFS/03_assets/photos_source";
export const meta = {
  job: "BFSNE27HALL",
  shot: "S83",
  name: "OneProject",
  owner: "A",
  title: "Brand update concept 4: a hundred see-through order cards stream in and consolidate into one project card",
  design: { width: 4032, height: 1024 },
  fps: 30,
  seconds: 20,
  seed: 1783,
  checkpoints: [0.6, 2, 3.5, 5.5, 7.6, 8.6, 9.6, 10.6, 12.5, 15, 17.4, 18.2, 19.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/logo_std.svg" },
    crew: { src: `${PHOTOS}/BFS_PHO_Salt_Lake_Capabilities 008.jpg`, screenPx: 2900 },
    truss: { src: `${PHOTOS}/BFS_PHO_Salt_Lake_Capabilities 018.jpg`, maxPx: 3000, screenPx: 2000 },
  },
};

const W = 4032, H = 1024, D = 2400;
const CARD = { x: 250, y: 300, w: 900, h: 620 };       // the one project card (West, left of the door zone)
const TRUSS = { x: 1450, y: 330, w: 380, h: 260 };     // product chip photo (right of the card, above the door zone)
const BOX = { x: 2560, y: 290, w: 920 };               // content box (South, left of its door zone)
const cam = (tt) => ({ x: lerp(-30, 40, EASE.glide(segment(tt, 0, 17))), y: 0, z: lerp(0, 60, EASE.glide(segment(tt, 0, 17))) });
const DEPTHS = [-380, -120, 140];
const LABELS = ["Lumber", "Trusses", "Windows", "Doors", "Millwork", "Delivery", "Siding", "Framing"];

// world point at depth z that shows at screen point (sx, sy) at time tt (inverse of the Layer transform)
const toWorld = (sx, sy, z, tt) => {
  const c = cam(tt), f = D / (D - (c.z || 0) - z);
  return [W / 2 + c.x + (sx - W / 2) / f, H / 2 + c.y + (sy - H / 2) / f, f];
};

// the orders, fixed at setup from the seed
const ORDERS = (() => {
  const r = rng(meta.seed);
  const out = [];
  for (let i = 0; i < 54; i++) {
    const layer = i % 3;
    const s = [0.62, 0.85, 1.12][layer];
    const w = r.range(170, 270) * s, h = w * r.range(0.6, 0.78);
    out.push({
      i, layer, w, h,
      tx: r.range(180, 3880), ty: r.range(70, 900),       // settle point (screen)
      sx: -r.range(400, 1400), sy: r.range(-60, 1080),    // start (screen, off the left edge)
      t0: 0.2 + i * 0.075 + r.range(0, 0.25),             // stream in over ~4.5 s
      dur: r.range(2.8, 3.6),
      alpha: r.range(0.1, 0.26),
      label: r() < 0.28 ? r.pick(LABELS) : null,
      wob: r.range(0, 6.28),
      tc: 7.0 + r.range(0, 0.9),                           // starts converging
      keep: false,
    });
  }
  // far cards clear of the headline, card, content box and door zones stay behind as faint plan texture
  for (const o of out) {
    const door = o.ty > 640 && ((o.tx > 1100 && o.tx < 1660) || (o.tx > 3080 && o.tx < 3630));
    const box = o.tx > 2450 && o.tx < 3560 && o.ty < 700;
    o.keep = o.layer === 0 && o.tx > 1420 && !door && !box;
  }
  return out;
})();

function Order({ o, t, fps }) {
  const z = DEPTHS[o.layer];
  const cx = CARD.x + CARD.w / 2, cy = CARD.y + CARD.h / 2;
  const at = (tt) => {
    // screen-space centre and size of the order card at time tt
    const u = EASE.drop(segment(tt, o.t0, o.t0 + o.dur));
    let x = lerp(o.sx, o.tx, u), y = lerp(o.sy, o.ty, u), w = o.w, h = o.h;
    // gentle drift once settled
    const settle = segment(tt, o.t0 + o.dur * 0.6, o.t0 + o.dur);
    x += settle * 14 * Math.sin(tt * 0.5 + o.wob); y += settle * 9 * Math.sin(tt * 0.37 + o.wob * 1.7);
    // converge into the project card
    const v = o.keep ? 0 : EASE.glide(segment(tt, o.tc, o.tc + 1.9));
    if (o.keep) x += 1700 * EASE.inOut(segment(tt, 17.0 + (o.tx / W) * 0.3, 19.3));
    x = lerp(x, cx, v); y = lerp(y, cy, v); w = lerp(w, CARD.w, v); h = lerp(h, CARD.h, v);
    return { x, y, w, h, v };
  };
  const a = at(t), b = at(t - 1 / fps);
  if (t < o.t0 || a.v >= 1) return null;
  const [wx, wy, f] = toWorld(a.x, a.y, z, t), [px, py] = toWorld(b.x, b.y, z, t - 1 / fps);
  const ww = a.w / f, hh = a.h / f;
  const op = clamp(segment(t, o.t0, o.t0 + 0.4)) * (1 - clamp((a.v - 0.3) / 0.6)) * (o.keep ? lerp(1, 0.45, segment(t, 7, 9)) * (1 - env(t, 18.0, 19.4)) : 1);
  return (
    <Move pos={(tt) => (tt === t ? [wx, wy] : [px, py])} t={t} fps={fps} opacity={op}>
      <SeeCard x={-ww / 2} y={-hh / 2} w={ww} h={hh} tint={C.builder_blue} alpha={o.alpha} edge={C.digital_blue} edgeW={2.5} radius={10}>
        {o.label && <Chip x={12} y={hh - 46} text={o.label} size={20} />}
        <div style={abs({ left: 0, top: 0, width: 18, height: 18, background: C.digital_blue, opacity: 0.9 })} />
      </SeeCard>
    </Move>
  );
}

function Shot({ assets }) {
  const { t, fps } = useClock();
  const measure = useMeasure();
  const out = (delay) => (tt) => [1700 * EASE.inOut(segment(tt, 17.0 + delay, 19.3 + delay * 0.5)), 0];
  const fade = (delay) => 1 - env(t, 18.0 + delay, 19.4 + delay * 0.3);

  // project card: background rises from the bottom (9.2-11.0)
  const rise = env(t, 9.2, 11.0, EASE.reveal);
  const cardTop = CARD.y + CARD.h * (1 - rise);
  // headline: ONE PROJECT. (Bold, Graphite) above; NOT A HUNDRED ORDERS. (Medium, white) straddling the card top
  const s1 = 150, s2 = 70, cap = 0.72;
  const l1y = CARD.y - s1 * cap - s2 * cap * 0.5 - 34;
  const l2y = CARD.y - s2 * cap * 0.22;
  const p1 = env(t, 9.6, 10.8, EASE.drop);
  const w1 = measure("ONE PROJECT.", { weight: "bold", size: s1, tracking: -11 });

  return (
    <Scene W={W} H={H} cam={cam} t={t} fps={fps} D={D} background={C.limestone_white}>
      {[0, 1, 2].map((L) => (
        <Layer key={L} z={DEPTHS[L]} blur={false}>
          {ORDERS.filter((o) => o.layer === L).map((o) => <Order key={o.i} o={o} t={t} fps={fps} />)}
        </Layer>
      ))}

      {/* the project card + its stack frames + headline (z 0) */}
      <Layer z={0}>
        <Move pos={out(0)} t={t} fps={fps} opacity={fade(0)}>
          <PlanFrame x={CARD.x + 60} y={CARD.y + 52} w={CARD.w} h={CARD.h - 20} p={env(t, 8.9, 10.4)} color={C.digital_blue} width={2.5} from="br" opacity={0.7} />
          <PlanFrame x={CARD.x + 30} y={CARD.y + 26} w={CARD.w} h={CARD.h - 10} p={env(t, 8.7, 10.1)} color={C.builder_blue} width={2.5} from="br" nodes nodeSize={12} />
          <PhotoCard {...CARD} src={assets.crew} imgW={3200} imgH={2133} focus={[0.3, 0.42]} radius={22} reveal={rise} revealFrom="bottom">
            <div style={abs({ left: 0, top: 0, width: CARD.w, height: CARD.h * 0.35, background: `linear-gradient(${rgba(C.dark_navy, 0.5)}, ${rgba(C.dark_navy, 0)})` })} />
          </PhotoCard>
          <OneDot x={CARD.x + 14} y={l1y} capH={s1 * cap} color={C.safety_green} p={env(t, 9.3, 9.9, EASE.drop)} />
          <div style={abs({ left: 0, top: 0, width: "100%", height: "100%", opacity: p1, transform: `translateY(${(1 - p1) * -60}px)` })}>
            <Type text="ONE PROJECT." weight="bold" size={s1} tracking={-11} fill={C.graphite} x={CARD.x + 14} y={l1y} />
          </div>
          <div style={abs({ left: 0, top: 0, width: "100%", height: "100%", clipPath: `inset(${Math.max(0, cardTop - s2 * cap * 0.5)}px 0 0 0)` })}>
            <Type text="NOT A HUNDRED ORDERS." weight="medium" size={s2} tracking={-8} fill={C.limestone_white} x={CARD.x + 18} y={l2y}
              style={{ filter: `drop-shadow(0 5px 8px rgba(0,0,0,0.28))` }} />
          </div>
        </Move>
        {/* product chip: trusses (photo card + Graphite label) */}
        <Move pos={(tt) => [out(0.12)(tt)[0], lerp(500, 0, EASE.drop(segment(tt, 11.0, 12.6)))]} t={t} fps={fps} opacity={(env(t, 11.0, 11.5)) * fade(0.12)}>
          <PhotoCard {...TRUSS} src={assets.truss} imgW={3000} imgH={1999} focus={[0.45, 0.4]} radius={16} />
          <Chip x={TRUSS.x + 20} y={TRUSS.y + TRUSS.h - 26} text="Trusses" size={30} />
        </Move>
      </Layer>

      {/* nearer: Builder Tab, content box, logo (kept >= 150 px from the edges) */}
      <Layer z={110}>
        <Move pos={out(0.06)} t={t} fps={fps} opacity={fade(0.06)}>
          <BuilderTab x={CARD.x + CARD.w + 118} y={CARD.y + 20} h={420} text="Multi-Family Builders" size={28} side="right" p={env(t, 10.6, 12.0)} />
        </Move>
        <Move pos={(tt) => [out(0.24)(tt)[0], lerp(380, 0, EASE.drop(segment(tt, 11.8, 13.6)))]} t={t} fps={fps} opacity={(env(t, 11.8, 12.3)) * fade(0.24)}>
          <ContentBox x={BOX.x} y={BOX.y} w={BOX.w} size={46} p={env(t, 12.0, 14.2, EASE.inOut)} frame={C.builder_blue} bar={C.safety_green}
            body={["Products, components and deliveries coordinated", "around your schedule, with a local team that", "understands how it all fits together."]}
            ctaColor={C.safety_green} ctaText={C.dark_navy} />
        </Move>
        <Move pos={out(0.36)} t={t} fps={fps} opacity={(env(t, 12.6, 13.6)) * fade(0.36)}>
          <Logo src={assets.logo} x={3500} y={120} h={80} />
        </Move>
      </Layer>
    </Scene>
  );
}

export default function BFSNE27HALL_S83({ assets }) {
  const data = useJson(assets);
  if (!data) return null;
  return (
    <Stage W={W} H={H} background={C.limestone_white}>
      <FontProvider font={data.font}><Shot assets={assets} /></FontProvider>
    </Stage>
  );
}
