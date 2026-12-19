// BFSNE27GS S40 R4Plate1_Ripples: round 4 Sessions backplate example (5 s; designed as a 24 s loop). Owner: B. 2D (DOM).
// Offset rounded outlines (the brand's Hulu border) ripple slowly outward from the centre card across all five screens,
// Digital Blue and Accent, each with its offset twin and square nodes riding it, over a Builder Blue glow into navy.
import React from "react";
import { useT } from "../lib/three.jsx";
import { useGsAssets, RoundOutline, rectAt, rgba, C, abs } from "../lib/gs.jsx";
import { lerp } from "../lib/math.js";
import { ASSETS, PlateDOM, W, H, CX, CY, frac } from "../lib/gs_plate4.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S40", name: "R4Plate1_Ripples", owner: "B",
  title: "Round 4 Sessions backplate example 1 Ripples: offset rounded outlines ripple slowly outward from the centre card",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 5, seed: 2740,
  checkpoints: [0, 1.5, 3, 4.966],
  assets: ASSETS,
};

const N = 6, LIFE = 12;                                     // a new ripple every 2 s, each lives 12 s (periodic in 24)
function Ripples({ t }) {
  const out = [];
  for (let k = 0; k < N; k++) {
    const u = frac(t / LIFE + k / N), e = Math.pow(u, 0.8);
    const w = lerp(2900, W * 1.04, e), h = lerp(1360, 1840, Math.sqrt(e)), r = lerp(44, 120, e);
    const o = Math.pow(Math.sin(Math.PI * u), 1.3);
    const x = CX - w / 2, y = CY - h / 2, col = k % 2 ? C.accent_blue : C.digital_blue;
    out.push(<RoundOutline key={`a${k}`} x={x} y={y} w={w} h={h} r={r} color={rgba(col, 0.8 * o)} width={lerp(8, 16, e)} />);
    out.push(<RoundOutline key={`b${k}`} x={x + 48 + 60 * e} y={y + 48 + 60 * e} w={w} h={h} r={r} color={rgba(C.digital_blue, 0.28 * o)} width={6} />);
    for (let j = 0; j < 6; j++) {
      const [nx, ny] = rectAt(x, y, w, h, j / 6 + 0.04 + k * 0.11 + t / 24);
      out.push(<div key={`n${k}${j}`} style={abs({ left: nx - 22, top: ny - 22, width: 44, height: 44, background: j % 3 ? C.digital_blue : C.safety_green, opacity: o })} />);
    }
  }
  return out;
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  if (!a) return null;
  return (
    <PlateDOM t={t} a={a}>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: `radial-gradient(ellipse 45% 160% at 50% 50%, ${C.builder_blue} 0%, ${C.dark_navy} 100%)` })} />
      <Ripples t={t} />
    </PlateDOM>
  );
}
