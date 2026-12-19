// BFSNE27GS S39 R3Plate2V6_Tide: round 3, Sessions backplate, a variation of SoftShapes (S27, Ian's pick of round 2).
// Owner: B. 2.5D (DOM). Kit: mograph/lib/gs_soft.jsx. 24 s exact loop, calm, not white, centre card freezable.
// Large soft Accent and Digital Blue tides roll inward under the shapes, One Dot squircles on the near layer, thin accent bars (Digital Blue, Accent, a little Safety Green and Builder Red) gliding a little faster between them.
import React from "react";
import { AbsoluteFill } from "remotion";
import { useT } from "../lib/three.jsx";
import { FontProvider } from "../lib/bfs.jsx";
import { LOOKS, per, useGsAssets, Seams, PunchStage, CentreCard, C } from "../lib/gs.jsx";
import { SoftField } from "../lib/gs_soft.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S39", name: "R3Plate2V6_Tide", owner: "B",
  title: "Round 3 Sessions backplate SoftShapes V6 Tide: soft colour tides roll inward with squircles and accent bars",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 24, seed: 2739,
  checkpoints: [0, 4, 8, 12, 16, 20, 23.966],
  assets: {
    font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
    logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
  },
};

const L = 24;
const FIELD = `linear-gradient(90deg, ${C.builder_blue} 0%, ${C.dark_navy} 40%, ${C.dark_navy} 60%, ${C.builder_blue} 100%)`;
const GLOW = { c: C.accent_blue, a: 0.25 };
const LAYERS = [
  { P: 4320, blur: 110, wob: 80, shapes: [{ x: 0, y: 150, w: 2600, h: 1600, c: C.accent_blue, a: 0.55, r: 1400 }, { x: 2300, y: -400, w: 1800, h: 1300, c: C.digital_blue, a: 0.25, r: 1200 }] },
  { P: 2880, n: 2, blur: 5, wob: 18, shapes: [{ x: 200, y: 420, w: 1400, h: 90, c: C.digital_blue, a: 0.5, r: 45 }, { x: 1500, y: 1320, w: 900, h: 70, c: C.accent_blue, a: 0.65, r: 35 }, { x: 900, y: 930, w: 600, h: 60, c: C.safety_green, a: 0.45, r: 30 }] },
  { P: 5760, blur: 0, shapes: [{ x: 700, y: 300, w: 1000, h: 1000, c: C.builder_blue, a: 0.75, r: 300, ol: true }, { x: 3300, y: 1000, w: 700, h: 700, c: C.accent_blue, a: 0.45, r: 210 }, { x: 4600, y: 250, w: 420, h: 420, c: C.digital_blue, a: 0.32, r: 126, ol: true }, { x: 2400, y: 1560, w: 520, h: 110, c: C.builder_red, a: 0.65, r: 55 }] },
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
