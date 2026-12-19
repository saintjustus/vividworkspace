// BFSNE27GS S42 R4Plate3_Ribbons: round 4 Sessions backplate example (5 s; designed as a 24 s loop). Owner: B. 2D (DOM).
// Soft flowing ribbons of colour (Accent, Builder Blue, Digital Blue) and thin crisp lines wave across the screens,
// their crests travelling slowly in toward the centre, mirrored left and right so they meet behind the card.
import React from "react";
import { useT } from "../lib/three.jsx";
import { useGsAssets, rgba, C, abs } from "../lib/gs.jsx";
import { ASSETS, PlateDOM, Halves, W, H, HALF, TAU } from "../lib/gs_plate4.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S42", name: "R4Plate3_Ribbons", owner: "B",
  title: "Round 4 Sessions backplate example 3 Ribbons: soft flowing ribbons of colour and thin lines wave in toward the centre",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 5, seed: 2742,
  checkpoints: [0, 1.5, 3, 4.966],
  assets: ASSETS,
};

const SOFT = [
  { y0: 760, A1: 280, l1: 9000, P1: 24, A2: 110, l2: 3600, P2: 12, w: 460, c: C.accent_blue, a: 0.42, ph: 0 },
  { y0: 1300, A1: 320, l1: 7200, P1: 12, A2: 140, l2: 4200, P2: 24, w: 560, c: C.builder_blue, a: 0.8, ph: 0.4 },
  { y0: 420, A1: 200, l1: 11000, P1: 24, A2: 90, l2: 3000, P2: 8, w: 300, c: C.digital_blue, a: 0.22, ph: 0.7 },
];
const CRISP = [
  { y0: 900, A1: 240, l1: 9000, P1: 24, A2: 110, l2: 3600, P2: 12, w: 10, c: C.digital_blue, a: 0.85, ph: 0.05 },
  { y0: 1080, A1: 280, l1: 7200, P1: 12, A2: 120, l2: 4200, P2: 24, w: 6, c: C.limestone_white, a: 0.28, ph: 0.45 },
  { y0: 1500, A1: 200, l1: 8000, P1: 24, A2: 80, l2: 2600, P2: 8, w: 14, c: C.accent_blue, a: 0.75, ph: 0.2 },
  { y0: 560, A1: 220, l1: 10000, P1: 12, A2: 70, l2: 3400, P2: 24, w: 5, c: C.safety_green, a: 0.6, ph: 0.85 },
];
function path(R, t, k) {
  const pts = [];
  for (let x = k * HALF - 100; x <= (k + 1) * HALF + 100; x += 80) {
    const m = x < HALF ? x : W - x;                          // mirrored about the centre
    const y = R.y0 + R.A1 * Math.sin(TAU * (m / R.l1 - t / R.P1 + R.ph)) + R.A2 * Math.sin(TAU * (m / R.l2 - t / R.P2 + R.ph * 2));
    pts.push(`${pts.length ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join("");
}
function Layer({ list, t, blur }) {
  return (
    <Halves style={{ filter: blur ? `blur(${blur}px)` : undefined }}>
      {(k) => (
        <svg width={HALF} height={H} viewBox={`${k * HALF} 0 ${HALF} ${H}`} style={abs({ left: 0, top: 0, overflow: "visible" })}>
          {list.map((R, i) => <path key={i} d={path(R, t, k)} fill="none" stroke={rgba(R.c, R.a)} strokeWidth={R.w} strokeLinecap="round" />)}
        </svg>
      )}
    </Halves>
  );
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  if (!a) return null;
  return (
    <PlateDOM t={t} a={a}>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: `linear-gradient(180deg, ${C.dark_navy} 0%, ${C.dark_navy} 45%, ${C.builder_blue} 130%)` })} />
      <Layer list={SOFT} t={t} blur={46} />
      <Layer list={CRISP} t={t} blur={0} />
    </PlateDOM>
  );
}
