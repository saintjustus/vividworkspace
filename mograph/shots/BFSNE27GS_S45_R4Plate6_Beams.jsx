// BFSNE27GS S45 R4Plate6_Beams: round 4 Sessions backplate example (5 s; designed as a 24 s loop). Owner: B. 2D (DOM).
// Soft stage-light beams in Accent, Digital Blue and Builder Blue fall from fixtures along the top edge and sway slowly,
// crossing each other through a low haze, mirrored left and right around the centre card.
import React from "react";
import { useT } from "../lib/three.jsx";
import { useGsAssets, per, rgba, C, abs } from "../lib/gs.jsx";
import { ASSETS, PlateDOM, Halves, W, H, HALF, L4 } from "../lib/gs_plate4.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S45", name: "R4Plate6_Beams", owner: "B",
  title: "Round 4 Sessions backplate example 6 Beams: soft stage-light beams sway slowly from fixtures along the top",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 5, seed: 2745,
  checkpoints: [0, 1.5, 3, 4.966],
  assets: ASSETS,
};

const BEAMS = [
  { x: 500, w: 700, c: C.accent_blue, a: 0.38, base: 14, amp: 7, k: 1, ph: 0 },
  { x: 1500, w: 520, c: C.digital_blue, a: 0.26, base: -10, amp: 9, k: 2, ph: 0.2 },
  { x: 2400, w: 900, c: C.builder_blue, a: 0.7, base: 8, amp: 6, k: 1, ph: 0.45 },
  { x: 3300, w: 600, c: C.accent_blue, a: 0.32, base: -16, amp: 8, k: 1, ph: 0.7 },
  { x: 4300, w: 760, c: C.digital_blue, a: 0.22, base: 12, amp: 10, k: 2, ph: 0.1 },
  { x: 5300, w: 560, c: C.accent_blue, a: 0.3, base: -8, amp: 7, k: 1, ph: 0.55 },
  { x: 6200, w: 820, c: C.builder_blue, a: 0.6, base: 18, amp: 6, k: 1, ph: 0.85 },
];
function Beam({ B, t, mirror }) {
  const ang = (B.base + B.amp * per(t, L4, B.k, B.ph)) * (mirror ? -1 : 1);
  const x = mirror ? HALF - B.x - B.w : B.x;
  return (
    <>
      <div style={abs({ left: x, top: -60, width: B.w, height: 2900, transformOrigin: "50% 0%", transform: `rotate(${ang}deg)`, filter: "blur(22px)",
        background: `linear-gradient(90deg, ${rgba(B.c, 0)} 0%, ${rgba(B.c, B.a)} 50%, ${rgba(B.c, 0)} 100%)`,
        WebkitMaskImage: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0.55) 55%, transparent 92%)", maskImage: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0.55) 55%, transparent 92%)" })} />
      <div style={abs({ left: x + B.w / 2 - 80, top: 14, width: 160, height: 26, borderRadius: 8, background: C.limestone_white, opacity: 0.85, boxShadow: `0 0 60px 20px ${rgba(B.c, 0.6)}` })} />
    </>
  );
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  if (!a) return null;
  return (
    <PlateDOM t={t} a={a}>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: `linear-gradient(180deg, ${C.dark_navy} 0%, ${C.dark_navy} 60%, ${C.builder_blue} 140%)` })} />
      <Halves>{(k) => BEAMS.map((B, i) => <Beam key={i} B={B} t={t} mirror={k === 1} />)}</Halves>
      <div style={abs({ left: 0, top: H - 520, width: W, height: 520, background: `linear-gradient(180deg, ${rgba(C.accent_blue, 0)} 0%, ${rgba(C.accent_blue, 0.22)} 100%)` })} />
    </PlateDOM>
  );
}
