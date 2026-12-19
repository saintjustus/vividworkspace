// BFSNE27GS S35 R3Plate2V2_GraphiteHaze: round 3, Sessions backplate, a variation of SoftShapes (S27, Ian's pick of round 2).
// Owner: B. 2.5D (DOM). Kit: mograph/lib/gs_soft.jsx. 24 s exact loop, calm, not white, centre card freezable.
// Graphite at the outer edges deepening to Dark Navy in the middle; translucent Digital Blue, Accent and Builder Blue shapes drift inward on three depths, a small Safety Green tab on the near layer.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { LOOKS, per, useGsAssets, Seams, PunchStage, CentreCard, C } from "../lib/gs.jsx";
import { SoftField } from "../lib/gs_soft.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S35", name: "R3Plate2V2_GraphiteHaze", owner: "B",
  title: "Round 3 Sessions backplate SoftShapes V2 Graphite Haze: translucent blue shapes drift inward over Graphite and navy",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2735,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24;
const FIELD = `linear-gradient(90deg, ${C.graphite} 0%, ${C.dark_navy} 22%, ${C.dark_navy} 78%, ${C.graphite} 100%)`;
const GLOW = { c: C.digital_blue, a: 0.18 };
const LAYERS = [
  { P: 2880, blur: 30, shapes: [{ x: 200, y: -200, w: 1700, h: 1500, c: C.digital_blue, a: 0.08 }, { x: 1500, y: 900, w: 1200, h: 1200, c: C.accent_blue, a: 0.16 }] },
  { P: 4320, blur: 9, shapes: [{ x: 300, y: 700, w: 2000, h: 1400, c: C.builder_blue, a: 0.5 }, { x: 2600, y: -300, w: 1500, h: 1100, c: C.accent_blue, a: 0.22 }, { x: 2900, y: 1250, w: 900, h: 520, c: C.safety_green, a: 0.07 }] },
  { P: 5760, blur: 0, shapes: [{ x: 600, y: 260, w: 1900, h: 1100, c: C.accent_blue, a: 0.28, ol: true }, { x: 3500, y: 980, w: 1500, h: 760, c: C.builder_blue, a: 0.72, ol: true, bar: true }, { x: 3900, y: 160, w: 700, h: 420, c: C.digital_blue, a: 0.22 }, { x: 2650, y: 1520, w: 520, h: 190, c: C.safety_green, a: 0.6, r: 30 }] },
];

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  const look = LOOKS.dark;
  if (!a) return null;
  return (
    <AbsoluteFill>
      <PunchStage background={C.dark_navy}>
        <SoftField t={t} L={L} layers={LAYERS} field={FIELD} glow={GLOW} />
        <FontProvider font={a.font}><CentreCard look={look} logo={a.logo.url} mode="plate" t={t} L={L} /></FontProvider>
        <Seams look={look} />
      </PunchStage>
    </AbsoluteFill>
  );
}
