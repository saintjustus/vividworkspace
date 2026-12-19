// BFSNE27GS S49 R4Plate10_Cascade: round 4 Sessions backplate example (5 s; designed as a 24 s loop). Owner: B. 2D (DOM).
// Calm columns of small squares cascade slowly down the screens, each train with a bright Digital Blue head fading to
// Builder Blue, a few Safety Green heads, thinning toward the centre card on a navy field.
import React, { useMemo } from "react";
import { useT } from "../lib/three.jsx";
import { useGsAssets, rgba, C, abs } from "../lib/gs.jsx";
import { rng, clamp } from "../lib/math.js";
import { ASSETS, PlateDOM, Halves, W, H, HALF, CX, frac } from "../lib/gs_plate4.jsx";

export const meta = {
  job: "BFSNE27GS", shot: "S49", name: "R4Plate10_Cascade", owner: "B",
  title: "Round 4 Sessions backplate example 10 Cascade: calm columns of small squares cascade slowly down the screens",
  design: { width: 17280, height: 1920 }, fps: 30, seconds: 5, seed: 2749,
  checkpoints: [0, 1.5, 3, 4.966],
  assets: ASSETS,
};

const PITCH = 96, SQ = 60, N = 12;
function useTrains() {
  return useMemo(() => {
    const r = rng(meta.seed), out = [];
    for (let c = 0; c < W / PITCH; c++) {
      const x = c * PITCH + PITCH / 2, thin = clamp((Math.abs(x - CX) - 1500) / 3000);
      const n = Math.round(1 + 2 * thin * r() + thin);
      for (let k = 0; k < n; k++) out.push({ c, x, P: [24, 12, 8][Math.floor(r() * 3)], ph: r(), len: 5 + Math.floor(r() * N), green: r() < 0.05, a: 0.35 + 0.6 * thin });
    }
    return out;
  }, []);
}
function Trains({ t, k }) {
  const tr = useTrains(), out = [];
  tr.forEach((q, i) => {
    if (q.x < k * HALF || q.x >= (k + 1) * HALF) return;
    const span = H + (q.len + 1) * PITCH, head = -PITCH + frac(t / q.P + q.ph) * span;
    for (let j = 0; j < q.len; j++) {
      const y = head - j * PITCH; if (y < -PITCH || y > H + PITCH) continue;
      const f = 1 - j / q.len, col = j === 0 ? (q.green ? C.safety_green : C.digital_blue) : C.accent_blue;
      out.push(<rect key={`${i}_${j}`} x={q.x - k * HALF - SQ / 2} y={y - SQ / 2} width={SQ} height={SQ} rx={10} fill={rgba(col, q.a * (j === 0 ? 1 : 0.15 + 0.6 * f * f))} />);
    }
  });
  return <svg width={HALF} height={H} style={abs({ left: 0, top: 0 })}>{out}</svg>;
}

export default function Shot({ assets }) {
  const t = useT();
  const a = useGsAssets(assets);
  if (!a) return null;
  return (
    <PlateDOM t={t} a={a}>
      <div style={abs({ left: 0, top: 0, width: W, height: H, background: `linear-gradient(90deg, ${C.builder_blue} 0%, ${C.dark_navy} 35%, ${C.dark_navy} 65%, ${C.builder_blue} 100%)` })} />
      <Halves>{(k) => <Trains t={t} k={k} />}</Halves>
    </PlateDOM>
  );
}
