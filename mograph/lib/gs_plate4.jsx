// BFSNE27GS round 4 backplate kit (Agent B, 18 Dec 2026). Ian (18 Dec): 10 new 5 s backplate examples that differ from
// the current ones, no more simply floating shapes (S40-S49). Each is designed as a calm 24 s exact loop (every motion
// periodic in L4 = 24 s) and rendered as a 5 s example, so it shows the real backplate speed.
//
//   PlateDOM  PunchStage (two 8640 px halves) + children + centre card (plate) + seams
//   Plate3D   DOM back -> three.js canvas -> DOM front + centre card + seams
//   Halves    renders fn(k) into the left (k = 0) and right (k = 1) 8640 px halves, clipped, so blurred or filtered
//             content never makes a layer wider than Chrome's 16384 px limit
import React from "react";
import { AbsoluteFill } from "remotion";
import { ShotCanvas } from "./three.jsx";
import { FontProvider } from "./bfs.jsx";
import { GS, LOOKS, PunchStage, Seams, CentreCard, C, abs } from "./gs.jsx";

export const L4 = 24, W = GS.W, H = GS.H, HALF = W / 2, CX = W / 2, CY = GS.cy - 20;
export const frac = (x) => ((x % 1) + 1) % 1;
export const TAU = Math.PI * 2;
export const ASSETS = {
  font: { src: "clients:BFS/01_brand_identity/typography/brother1816_glyphs.json" },
  logo: { src: "clients:BFS/01_brand_identity/logos/BFS_Logo_Standard_RGB_Reversed.svg" },
};

function Card({ t, a }) {
  const look = LOOKS.dark;
  return (
    <>
      <FontProvider font={a.font}><CentreCard look={look} logo={a.logo.url} mode="plate" t={t} L={L4} /></FontProvider>
      <Seams look={look} />
    </>
  );
}

export function PlateDOM({ t, a, bg = C.dark_navy, children }) {
  return (
    <AbsoluteFill>
      <PunchStage background={bg}>{children}<Card t={t} a={a} /></PunchStage>
    </AbsoluteFill>
  );
}

export function Plate3D({ t, a, bg = C.dark_navy, back = null, front = null, fov = 10, children }) {
  return (
    <AbsoluteFill style={{ background: bg }}>
      {back && <PunchStage background={bg}>{back}</PunchStage>}
      <AbsoluteFill>
        <ShotCanvas design={{ W, H }} fov={fov} near={20} far={120000}>{children}</ShotCanvas>
      </AbsoluteFill>
      <PunchStage>{front}<Card t={t} a={a} /></PunchStage>
    </AbsoluteFill>
  );
}

export function Halves({ children, style }) {
  return [0, 1].map((k) => (
    <div key={k} style={abs({ left: k * HALF, top: 0, width: HALF, height: H, overflow: "hidden", ...(typeof style === "function" ? style(k) : style) })}>{children(k)}</div>
  ));
}
