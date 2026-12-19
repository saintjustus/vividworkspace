// BFSNE27GS S43 R4Plate4_Halftone: round 4 Sessions backplate example (5 s; designed as a 24 s loop). Owner: B. 2D (DOM).
// A halftone matrix of small rounded squares; slow waves swell and shrink the squares as they roll in from the outer
// edges toward the centre, Digital Blue on Builder Blue deepening to navy behind the card.
import React from "react";
import { useT } from "../lib/three.jsx";
import { useGsAssets, rgba, C, abs } from "../lib/gs.jsx";
import { clamp } from "../lib/math.js";
import { ASSETS, PlateDOM, Halves, W, H, HALF, CX, CY, TAU } from "../lib/gs_plate4.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S43", name: "R4Plate4_Halftone", owner: "B",
  title: "Round 4 Sessions backplate example 4 Halftone: a matrix of small squares swelling in slow waves that roll inward",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 5, seed: 2743,
  checkpoints: [0, 1.5, 3, 4.966],
  assets: ASSETS,
};

const PITCH = 120, COLS = HALF / PITCH, ROWS = H / PITCH;
function Dots({ t, k }) {
  const out = [];
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    const x = k * HALF + c * PITCH + PITCH / 2, y = r * PITCH + PITCH / 2;
    const d = Math.abs(x - CX) + 0.4 * Math.abs(y - CY);
    const w1 = 0.5 + 0.5 * Math.sin(TAU * (d / 3600 + t / 8));
    const w2 = 0.5 + 0.5 * Math.sin(TAU * (y / 1500 - t / 24 + x / 9000));
    const core = clamp((Math.abs(x - CX) - 1700) / 2600);
    const s = (10 + 78 * (0.72 * w1 + 0.28 * w2)) * (0.25 + 0.75 * core);
    const col = w1 > 0.9 && (c * 7 + r * 3) % 23 === 0 ? C.safety_green : C.digital_blue;
    out.push(<rect key={`${c}_${r}`} x={x - k * HALF - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.22} fill={rgba(col, 0.32 + 0.4 * w1)} />);
  }
  return <svg width={HALF} height={H} style={abs({ left: 0, top: 0 })}>{out}</svg>;
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  if (!a) return null;
  return (
    <PlateDOM t={t} a={a}>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: `linear-gradient(90deg, ${C.builder_blue} 0%, ${C.dark_navy} 42%, ${C.dark_navy} 58%, ${C.builder_blue} 100%)` })} />
      <Halves>{(k) => <Dots t={t} k={k} />}</Halves>
    </PlateDOM>
  );
}
