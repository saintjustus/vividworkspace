// BFSNE27GS S37 R3Plate2V4_DeepFocus: round 3, Sessions backplate, a variation of SoftShapes (S27, Ian's pick of round 2).
// Owner: B. 2.5D (DOM). Kit: mograph/lib/gs_soft.jsx. 24 s exact loop, calm, not white, centre card freezable.
// Dark Navy and blue shapes on Builder Blue (the inverse of S27) on four depths; the focus breathes once per loop, far shapes sharpening as the near ones soften and back again; a very near, very soft layer passes in front.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { LOOKS, per, useGsAssets, Seams, PunchStage, CentreCard, C } from "../lib/gs.jsx";
import { SoftField } from "../lib/gs_soft.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S37", name: "R3Plate2V4_DeepFocus", owner: "B",
  title: "Round 3 Sessions backplate SoftShapes V4 Deep Focus: navy and blue shapes on four depths, focus slowly pulls between near and far",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2737,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24;
const FIELD = `linear-gradient(90deg, ${C.builder_blue} 0%, ${C.builder_blue} 28%, ${C.dark_navy} 44%, ${C.dark_navy} 56%, ${C.builder_blue} 72%, ${C.builder_blue} 100%)`;
const GLOW = { c: C.accent_blue, a: 0.22 };
const foc = (t) => 0.5 + 0.5 * per(t, L, 1);             // 0..1 once per loop
const LAYERS = [
  { P: 2400, blur: (t) => 3 + 28 * foc(t), shapes: [{ x: 200, y: 100, w: 1300, h: 1100, c: C.dark_navy, a: 0.55 }, { x: 1500, y: 1100, w: 800, h: 700, c: C.digital_blue, a: 0.16 }, { x: 1700, y: 200, w: 500, h: 300, c: C.dark_navy, a: 0.5 }] },
  { P: 3600, blur: 8, shapes: [{ x: 300, y: 800, w: 1700, h: 1100, c: C.accent_blue, a: 0.32 }, { x: 2200, y: -200, w: 1200, h: 1000, c: C.dark_navy, a: 0.5 }, { x: 2500, y: 1300, w: 700, h: 400, c: C.digital_blue, a: 0.2 }] },
  { P: 5760, blur: (t) => 3 + 26 * (1 - foc(t)), shapes: [{ x: 500, y: 300, w: 2000, h: 1150, c: C.dark_navy, a: 0.72, ol: true }, { x: 3400, y: 1000, w: 1500, h: 760, c: C.accent_blue, a: 0.4, ol: true, bar: true }, { x: 3800, y: 120, w: 760, h: 440, c: C.dark_navy, a: 0.6 }] },
  { P: 8640, blur: 44, opacity: 0.8, wob: 60, shapes: [{ x: 1200, y: -500, w: 2600, h: 1500, c: C.digital_blue, a: 0.12 }, { x: 5200, y: 1200, w: 2200, h: 1400, c: C.accent_blue, a: 0.16 }] },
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
