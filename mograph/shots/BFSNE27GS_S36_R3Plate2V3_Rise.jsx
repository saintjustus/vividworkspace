// BFSNE27GS S36 R3Plate2V3_Rise: round 3, Sessions backplate, a variation of SoftShapes (S27, Ian's pick of round 2).
// Owner: B. 2.5D (DOM). Kit: mograph/lib/gs_soft.jsx. 24 s exact loop, calm, not white, centre card freezable.
// The same soft shapes rising slowly instead of drifting inward, over a field that glows Builder Blue at the bottom and deepens to navy at the top; each layer rises exactly one of its periods per loop.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { LOOKS, per, useGsAssets, Seams, PunchStage, CentreCard, C } from "../lib/gs.jsx";
import { SoftField } from "../lib/gs_soft.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S36", name: "R3Plate2V3_Rise", owner: "B",
  title: "Round 3 Sessions backplate SoftShapes V3 Rise: translucent brand shapes rise slowly on three depths over Builder Blue to navy",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2736,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24;
const FIELD = `linear-gradient(0deg, ${C.builder_blue} 0%, ${C.dark_navy} 78%)`;
const GLOW = { c: C.accent_blue, a: 0.3 };
const LAYERS = [
  { mode: "rise", P: 2400, blur: 28, shapes: [{ x: 600, y: 300, w: 1600, h: 1400, c: C.accent_blue, a: 0.2 }, { x: 3800, y: 1400, w: 1300, h: 1100, c: C.digital_blue, a: 0.1 }, { x: 6400, y: 200, w: 1200, h: 1000, c: C.accent_blue, a: 0.16 }] },
  { mode: "rise", P: 3200, blur: 8, shapes: [{ x: 300, y: 900, w: 1800, h: 1200, c: C.builder_blue, a: 0.55 }, { x: 2900, y: 200, w: 1400, h: 1000, c: C.accent_blue, a: 0.28 }, { x: 5200, y: 1700, w: 1700, h: 1000, c: C.builder_blue, a: 0.5 }, { x: 7000, y: 600, w: 800, h: 480, c: C.limestone_white, a: 0.06 }] },
  { mode: "rise", P: 4000, blur: 0, shapes: [{ x: 900, y: 500, w: 1600, h: 900, c: C.accent_blue, a: 0.34, ol: true }, { x: 3600, y: 2200, w: 1400, h: 700, c: C.builder_blue, a: 0.75, ol: true, bar: true }, { x: 5700, y: 1000, w: 1500, h: 800, c: C.accent_blue, a: 0.3, ol: true }, { x: 2600, y: 3300, w: 600, h: 360, c: C.digital_blue, a: 0.28 }] },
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
