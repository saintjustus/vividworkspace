// BFSNE27HALL S80 BrandPlanTriptych: brand-update concept 1 of 10 (Isaiah, 17 Dec 2026). Owner: A.
// The foyer wall (61384-26 Foyer Wall V5) in motion on the hallway canvas (West 0-2432 + South 2432-4032, built
// 4032x1024, rendered natively at 12096x3072). Limestone ground; the One Dot starts the story, plan frames draw on,
// the truck card's background rises and uncovers YOU BUILD (Y3) while BUILT FOR HOW drops in, the house and
// crane cards slide in with motion blur, a see-through Builder Blue content box lands over the crane card's edge.
// A slow parallax camera (about 3 % push, Y16) holds the group; the exit is a Builder Blue panel that pushes the
// cards off to the right (motion blur) and then shrinks inward to Limestone (Y7), so the loop restarts clean.
// Door zones (W x 1178-1582, S x 3154-3555, y 768-1024) carry nothing important.
import React from "react";
import { useVideoConfig } from "remotion";
import {
  C, EASE, env, rgba, abs, clamp, lerp, segment, useClock, useJson, FontProvider, Stage, Scene, Layer, Move, MotionBlur,
  PhotoCard, PlanFrame, PlanRoute, Headline, headlineMetrics, useMeasure, ContentBox, contentBoxHeight, SeeCard, Chip, BuilderTab, Logo, Type, OneDot,
} from "../lib/bfs.jsx";

const SRC = "D:/MotionPipeline/brandupdate/src";
export const meta = {
  job: "BFSNE27HALL",
  shot: "S80",
  name: "BrandPlanTriptych",
  owner: "A",
  title: "Brand update concept 1: foyer-wall triptych with plan frames, background-extend lockup, see-through content box",
  design: { width: 4032, height: 1024 },
  fps: 30,
  seconds: 20,
  seed: 1780,
  checkpoints: [0.5, 2, 3.5, 5, 7, 10, 13, 16.8, 17.6, 18.4, 19.2, 19.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/logo_std.svg" },
    house: { src: `${SRC}/foyer_house.jpg`, screenPx: 3300 },
    truck: { src: `${SRC}/foyer_truck.jpg`, screenPx: 3800 },
    crane: { src: `${SRC}/foyer_crane.jpg`, screenPx: 2500 },
  },
};

const W = 4032, H = 1024;
// layout (design px)
const TRUCK = { x: 1250, y: 300, w: 1080, h: 450 };
const HOUSE = { x: 215, y: 260, w: 960, h: 670 };
const CRANE = { x: 2530, y: 130, w: 560, h: 770 };
const BOX = { x: 2860, y: 330, w: 880 };

function Shot({ assets, font }) {
  const { t, fps } = useClock();
  const measure = useMeasure();
  // camera: slow lateral drift and a ~3 % push over the hold
  const cam = (tt) => ({ x: lerp(-40, 30, EASE.glide(segment(tt, 0, 17))), y: 0, z: lerp(0, 72, EASE.glide(segment(tt, 0, 17))) });

  // ---- exit transition: a Builder Blue panel wipes in from the left (16.4-17.9), cards pushed right, then the
  // panel shrinks inward to Limestone (18.4-19.8)
  const wipe = env(t, 16.4, 17.9, EASE.inOut);
  const push = (delay) => (tt) => [4600 * EASE.inOut(segment(tt, 16.4 + delay * 0.5, 17.9 + delay * 0.5)), 0];
  const shrink = env(t, 18.4, 19.8, EASE.inOut);

  // ---- headline over the truck card (background-extend reveal, Y3)
  const hm = headlineMetrics(measure, "BUILT FOR HOW", "YOU BUILD", { size1: 88, ratio: 1.4 });
  const hx = HOUSE.x + HOUSE.w / 2, hy = HOUSE.y - hm.y2 - hm.size2 * 0.72 * 0.15;
  const rise = env(t, 0.9, 3.1, EASE.reveal);              // house card background rises
  const cardTop = HOUSE.y + HOUSE.h * (1 - rise);          // its rising top edge
  const l2Top = hy + hm.y2;                                // YOU BUILD cap top

  const boxH = contentBoxHeight(46, 3);
  return (
    <Scene W={W} H={H} cam={cam} t={t} fps={fps} D={2400}>
      {/* far: faint plan grid on Limestone */}
      <Layer z={-500}>
        <div style={abs({ left: -400, top: -200, width: W + 800, height: H + 400, background: C.limestone_white })} />
      </Layer>

      {/* plan route from the logo down the West edge (draws first) */}
      <Layer z={-120}>
        <Move pos={push(0)} t={t} fps={fps}>
          <PlanRoute points={[[2465, 60], [3960, 60], [3960, 250]]} p={env(t, 3.2, 5.6)} color={C.builder_blue} width={3} nodes={[0, 2]} nodeSize={16} />
          {/* block that slides along the South top rule, accelerating (Y12) */}
          {(() => { const u = segment(t, 5.2, 9.5); const e = u * u * u; return u > 0 && u < 1 && <div style={abs({ left: lerp(2470, 3900, e), top: 60 - 9, width: 120, height: 18, background: C.builder_blue })} />; })()}
        </Move>
      </Layer>

      {/* cards (z 0) */}
      <Layer z={0}>
        <Move pos={(tt) => [push(0.2)(tt)[0], lerp(900, 0, EASE.drop(segment(tt, 2.2, 4.0)))]} t={t} fps={fps}>
          <PhotoCard {...TRUCK} src={assets.truck} imgW={6000} imgH={3000} focus={[0.5, 0.55]} radius={22} />
          <Chip x={TRUCK.x + TRUCK.w - 200} y={TRUCK.y + TRUCK.h - 78} text="Lumber" size={28} />
        </Move>
        <Move pos={push(0.1)} t={t} fps={fps}>
          <PhotoCard {...HOUSE} src={assets.house} imgW={4210} imgH={3850} focus={[0.4, 0.3]} radius={22} reveal={rise} revealFrom="bottom">
            <div style={abs({ left: 0, top: 0, width: HOUSE.w, height: HOUSE.h * 0.42, background: `linear-gradient(${rgba(C.dark_navy, 0.62)}, ${rgba(C.dark_navy, 0)})` })} />
          </PhotoCard>
          <BuilderTab x={HOUSE.x - 100} y={HOUSE.y + 200} h={420} text="Production Builders" size={28} p={env(t, 4.0, 5.4)} />
          <Chip x={HOUSE.x + HOUSE.w - 290} y={HOUSE.y + HOUSE.h - 78} text="Windows & Doors" size={28} opacity={env(t, 3.0, 3.8)} />
          <Headline x={hx} y={hy} l1="BUILT FOR HOW" l2="YOU BUILD" size1={88} align="center" tm
            p1={env(t, 1.5, 2.7, EASE.drop)} p2={1} pd={env(t, 0.2, 0.8, EASE.drop)}
            clip2={`inset(${Math.max(0, cardTop - hm.size2 * 0.72 * 0.35)}px 0 0 0)`} />
        </Move>
        <Move pos={(tt) => [lerp(1500, 0, EASE.drop(segment(tt, 2.8, 4.8))) + push(0.35)(tt)[0], 0]} t={t} fps={fps}>
          <PhotoCard {...CRANE} src={assets.crane} imgW={4200} imgH={4570} focus={[0.5, 0.35]} radius={22} />
          <Chip x={CRANE.x + 28} y={CRANE.y + CRANE.h - 78} text="Components" size={28} />
        </Move>
      </Layer>

      {/* plan frames + headline + tab (z 120: a touch nearer, so they slide over the photos) */}
      <Layer z={120}>
        <Move pos={push(0.1)} t={t} fps={fps}>
          <PlanFrame x={HOUSE.x + 44} y={HOUSE.y + 44} w={HOUSE.w} h={HOUSE.h - 30} p={env(t, 1.6, 4.2)} color={C.digital_blue} width={3} nodes nodeSize={14} from="tr"
            bar={{ side: "right", at: 0.7, len: 150, color: C.builder_blue, thick: 12 }} />
        </Move>
        <Move pos={(tt) => [push(0.2)(tt)[0], lerp(900, 0, EASE.drop(segment(tt, 2.4, 4.2)))]} t={t} fps={fps}>
          <PlanFrame x={TRUCK.x + 36} y={TRUCK.y + 36} w={TRUCK.w} h={TRUCK.h - 20} p={env(t, 3.2, 5.0)} color={C.builder_blue} width={2.5} from="br" />
        </Move>
        <Move pos={(tt) => [lerp(1500, 0, EASE.drop(segment(tt, 3.0, 5.0))) + push(0.35)(tt)[0], 0]} t={t} fps={fps}>
          <PlanFrame x={CRANE.x - 34} y={CRANE.y - 34} w={CRANE.w} h={CRANE.h} p={env(t, 3.8, 5.6)} color={C.digital_blue} width={3} nodes nodeSize={14} from="tl" />
        </Move>
      </Layer>

      {/* see-through content box over the crane card's edge (z 200) */}
      <Layer z={200}>
        <Move pos={(tt) => [push(0.45)(tt)[0], lerp(420, 0, EASE.drop(segment(tt, 4.6, 6.4)))]} t={t} fps={fps} opacity={env(t, 4.6, 5.2)}>
          <SeeCard x={BOX.x - 20} y={BOX.y - 20} w={BOX.w + 40} h={boxH + 40} tint={C.builder_blue} alpha={0.78} edge={C.digital_blue} radius={16} />
          <ContentBox x={BOX.x} y={BOX.y} w={BOX.w} size={46} p={env(t, 5.0, 7.4, EASE.inOut)} bg="transparent" fg={C.limestone_white} bodyFg={C.limestone_white} frame={null}
            title={[["No One Way ", "regular"], ["to Build", "bold"]]} bar={C.digital_blue}
            body={["We bring together products, services, digital", "tools, local expertise, and national scale, all", "designed around the way you run your business."]}
            ctaColor={C.builder_red} ctaText={C.limestone_white} />
        </Move>
        <Move pos={push(0)} t={t} fps={fps} opacity={env(t, 0.3, 1.4)}>
          <Logo src={assets.logo} x={1960} y={110} h={92} />
        </Move>
      </Layer>

      {/* exit: Builder Blue panel with a Digital Blue leading edge, then shrinks inward to Limestone */}
      <Layer z={0} blur={false}>
        {wipe > 0 && (() => {
          const edge = lerp(-80, W + 80, wipe);
          const inset = shrink * 0.5;
          const prev = lerp(-80, W + 80, env(t - 1 / fps, 16.4, 17.9, EASE.inOut));
          return (
            <MotionBlur v={[edge - prev, 0]}>
              <div style={abs({ left: -200 + W * inset, top: H * inset, width: Math.max(0, Math.min(edge, W) + 200 - W * inset * 2), height: H * (1 - inset * 2), background: C.builder_blue, borderRadius: 30 * shrink })} />
              {shrink === 0 && <div style={abs({ left: edge - 6, top: 0, width: 12, height: H, background: C.digital_blue })} />}
            </MotionBlur>
          );
        })()}
      </Layer>
    </Scene>
  );
}

export default function BFSNE27HALL_S80({ assets }) {
  const data = useJson(assets);
  if (!data) return null;
  return (
    <Stage W={W} H={H} background={C.limestone_white}>
      <FontProvider font={data.font}><Shot assets={assets} font={data.font} /></FontProvider>
    </Stage>
  );
}
