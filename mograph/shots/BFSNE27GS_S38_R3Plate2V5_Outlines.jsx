// BFSNE27GS S38 R3Plate2V5_Outlines: round 3, Sessions backplate, a variation of SoftShapes (S27, Ian's pick of round 2).
// Owner: B. 2.5D (DOM). Kit: mograph/lib/gs_soft.jsx. 24 s exact loop, calm, not white, centre card freezable.
// A lighter, linear take: mostly offset rounded outlines (Digital Blue and Accent) with square nodes and a few soft fills, drifting inward on three depths over navy with Builder Blue at the outer edges.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { LOOKS, per, useGsAssets, Seams, PunchStage, CentreCard, C } from "../lib/gs.jsx";
import { SoftField } from "../lib/gs_soft.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S38", name: "R3Plate2V5_Outlines", owner: "B",
  title: "Round 3 Sessions backplate SoftShapes V5 Outlines: offset rounded outlines and nodes drift inward on three depths over navy",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2738,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24;
const FIELD = `linear-gradient(90deg, ${C.builder_blue} 0%, ${C.dark_navy} 30%, ${C.dark_navy} 70%, ${C.builder_blue} 100%)`;
const GLOW = { c: C.builder_blue, a: 0.5 };
const LAYERS = [
  { P: 2880, blur: 14, shapes: [{ x: 200, y: 100, w: 1600, h: 1300, c: C.digital_blue, a: 0.28, line: true, lw: 10 }, { x: 1400, y: 900, w: 1100, h: 900, c: C.accent_blue, a: 0.1 }] },
  { P: 4320, blur: 4, shapes: [{ x: 300, y: 700, w: 1900, h: 1100, c: C.accent_blue, a: 0.55, line: true, node: C.safety_green }, { x: 2500, y: 150, w: 1400, h: 900, c: C.digital_blue, a: 0.45, line: true }, { x: 2900, y: 1250, w: 900, h: 480, c: C.builder_blue, a: 0.4 }] },
  { P: 5760, blur: 0, shapes: [{ x: 600, y: 260, w: 1900, h: 1100, c: C.digital_blue, a: 0.9, line: true, ol: true, olc: "rgba(48,127,226,0.7)", node: C.digital_blue }, { x: 3500, y: 980, w: 1500, h: 760, c: C.builder_blue, a: 0.7, ol: true, bar: true }, { x: 3900, y: 160, w: 700, h: 420, c: C.accent_blue, a: 0.7, line: true, node: C.safety_green }] },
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
